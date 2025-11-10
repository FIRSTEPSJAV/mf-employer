import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { Router } from '@angular/router';
import axios from 'axios';
import { environment } from '../../environments/environment';
import { CommonModule } from '@angular/common';

interface ChatMessage {
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
}

interface CandidateResult {
  user_id: string;
  file_url: string;
  distance: number;
}

@Component({
  selector: 'app-chat-ia',
  imports: [CommonModule],
  templateUrl: './chat-ia.html',
  styleUrl: './chat-ia.css',
})
export class ChatIa implements OnInit, AfterViewChecked {
  @ViewChild('profileInput') profileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('locationInput') locationInput!: ElementRef<HTMLInputElement>;

  currentStep = 1;
  isLoading = false;
  isCompleted = false;
  months = 6;
  profilesCount = 1;

  selectedWorkMode: string = '';
  workModeOptions = ['Remoto', 'Presencial', 'Híbrido'];

  chatData = {
    profile: '',
    workMode: '',
    location: '',
    profilesCount: 1,
    months: 0,
  };

  chatMessages: ChatMessage[] = [
    {
      text: '1) ¿Qué perfil necesitas?',
      sender: 'ai',
      timestamp: this.getCurrentTime(),
    },
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    setTimeout(() => {
      if (this.profileInput) {
        this.profileInput.nativeElement.focus();
      }
    }, 100);
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom() {
    const chatContainer = document.querySelector('.chat-container');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }

  getCurrentTime(): string {
    return new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  submitProfile() {
    const input = this.profileInput.nativeElement;
    const profile = input.value.trim();

    if (profile) {
      this.chatData.profile = profile;
      this.addMessage(profile, 'user');

      setTimeout(() => {
        this.currentStep = 2;
        this.addMessage('2) ¿Qué modalidad de trabajo prefieres?', 'ai');
      }, 500);
    }
  }

  selectWorkMode(mode: string) {
    this.selectedWorkMode = mode;
    this.chatData.workMode = mode;
    this.addMessage(mode, 'user');

    setTimeout(() => {
      if (mode === 'Híbrido' || mode === 'Presencial') {
        this.currentStep = 3;
        this.addMessage('3) ¿En qué ubicación?', 'ai');

        setTimeout(() => {
          if (this.locationInput) {
            this.locationInput.nativeElement.focus();
          }
        }, 100);
      } else {
        this.currentStep = 4;
        this.addMessage('4) ¿Cuántos perfiles necesitas? (1-10)', 'ai');
      }
    }, 500);
  }

  submitLocation() {
    const input = this.locationInput.nativeElement;
    const location = input.value.trim();

    if (location) {
      this.chatData.location = location;
      this.addMessage(location, 'user');

      setTimeout(() => {
        this.currentStep = 4;
        this.addMessage('4) ¿Cuántos perfiles necesitas? (1-10)', 'ai');
      }, 500);
    }
  }

  incrementProfiles() {
    if (this.profilesCount < 10) {
      this.profilesCount++;
    }
  }

  decrementProfiles() {
    if (this.profilesCount > 1) {
      this.profilesCount--;
    }
  }

  submitProfilesCount() {
    this.chatData.profilesCount = this.profilesCount;
    const profileText = this.profilesCount === 1 ? '1 perfil' : `${this.profilesCount} perfiles`;
    this.addMessage(profileText, 'user');

    setTimeout(() => {
      this.currentStep = 5;
      this.addMessage(
        '5) ¿Por cuántos meses necesitas el' +
          (this.profilesCount === 1 ? ' perfil?' : 's perfiles?'),
        'ai'
      );
    }, 500);
  }

  incrementMonths() {
    this.months++;
  }

  decrementMonths() {
    if (this.months > 1) {
      this.months--;
    }
  }

  submitMonths() {
    this.chatData.months = this.months;
    this.addMessage(`${this.months} meses`, 'user');

    this.isLoading = true;

    setTimeout(() => {
      this.isLoading = false;
      this.showResults();
    }, 2000);
  }

  async showResults() {
    const results = `
      Perfecto! He registrado tu solicitud:
      • Perfil: ${this.chatData.profile}
      • Modalidad: ${this.chatData.workMode}
      ${this.chatData.location ? `• Ubicación: ${this.chatData.location}` : ''}
      • Cantidad: ${this.chatData.profilesCount} perfil${
      this.chatData.profilesCount !== 1 ? 'es' : ''
    }
      • Duración: ${this.chatData.months} meses
    `;
    
    const token = localStorage.getItem('employerToken');

    const req = {
      projectId: 0,
      project_description: this.chatData.profile,
      top_k: this.chatData.profilesCount,
    };

    try {
      const response = await axios.post(
        `${environment.apiUrl}/api/ms-offproj/projects/0/matchmaking`,
        req,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log('✅ Consulta exitosa', response.data);
      
      // Construir mensaje con resultados
      const matchResults = this.buildMatchResults(response.data.results);
      
      this.addMessage(results + matchResults, 'ai');
      
    } catch (error: any) {
      console.error('❌ Error al hacer consulta:', error);
      this.addMessage(`⚠️ Error al procesar la solicitud: ${error.message}`, 'ai');
      this.addMessage(results, 'ai');
    }

    this.isCompleted = true;
  }

  buildMatchResults(candidates: CandidateResult[]): string {
    if (!candidates || candidates.length === 0) {
      return '\n\n❌ No se encontraron candidatos que coincidan con tu búsqueda.';
    }

    // Ordenar por distancia (menor distancia = mejor)
    const sortedCandidates = candidates.sort((a, b) => a.distance - b.distance);
    
    let resultsHTML = `\n\n🎯 <strong>ENCONTRÉ ${sortedCandidates.length} CANDIDATOS</strong>\n\n`;
    
    sortedCandidates.forEach((candidate, index) => {
      const similarityPercent = this.calculateSimilarityPercent(candidate.distance);
      const stars = this.getSimilarityStars(candidate.distance);
      
      resultsHTML += `
        <div class="mb-3 p-3 bg-gray-50 rounded-lg">
          <div class="flex justify-between items-start">
            <div>
              <strong>${index + 1}. ${stars} Usuario ${candidate.user_id}</strong><br>
              📊 Coincidencia: <strong>${similarityPercent}%</strong><br>
              📄 CV: ${this.extractFileName(candidate.file_url)}
            </div>
            <button 
              onclick="window.open('/perfil/${candidate.user_id}', '_blank')" 
              class="btn btn-primary btn-sm"
            >
              Ver Perfil
            </button>
          </div>
        </div>
      `;
    });

    resultsHTML += `\n<em>💡 <strong>Entre más cercano a 0 la distancia, mejor la coincidencia</strong></em>`;
    
    return resultsHTML;
  }

  calculateSimilarityPercent(distance: number): number {
    // Convertir distancia a porcentaje de similitud
    const similarityPercent = Math.max(0, 100 - (distance * 100));
    return Math.round(similarityPercent * 10) / 10; // Redondear a 1 decimal
  }

  getSimilarityStars(distance: number): string {
    if (distance < 0.2) return '⭐⭐⭐⭐⭐';
    if (distance < 0.4) return '⭐⭐⭐⭐';
    if (distance < 0.6) return '⭐⭐⭐';
    if (distance < 0.8) return '⭐⭐';
    return '⭐';
  }

  extractFileName(fileUrl: string): string {
    const parts = fileUrl.split('/');
    return parts[parts.length - 1] || 'CV.pdf';
  }

  // Método para navegar al perfil (alternativa al onclick)
  viewProfile(userId: string) {
    this.router.navigate(['/perfil', userId]);
  }

  startNewSearch() {
    this.isCompleted = false;
    this.currentStep = 1;
    this.months = 6;
    this.profilesCount = 1;
    this.selectedWorkMode = '';
    this.chatData = {
      profile: '',
      workMode: '',
      location: '',
      profilesCount: 1,
      months: 0,
    };

    this.addMessage('¡Perfecto! Comencemos con una nueva búsqueda.', 'ai');
    this.addMessage('1) ¿Qué perfil necesitas?', 'ai');

    setTimeout(() => {
      if (this.profileInput) {
        this.profileInput.nativeElement.focus();
      }
    }, 100);
  }

  resetChat() {
    this.currentStep = 1;
    this.isCompleted = false;
    this.isLoading = false;
    this.months = 6;
    this.profilesCount = 1;
    this.selectedWorkMode = '';
    this.chatData = {
      profile: '',
      workMode: '',
      location: '',
      profilesCount: 1,
      months: 0,
    };
    this.chatMessages = [
      {
        text: '1) ¿Qué perfil necesitas?',
        sender: 'ai',
        timestamp: this.getCurrentTime(),
      },
    ];

    setTimeout(() => {
      if (this.profileInput) {
        this.profileInput.nativeElement.focus();
      }
    }, 100);
  }

  addMessage(text: string, sender: 'user' | 'ai') {
    this.chatMessages.push({
      text,
      sender,
      timestamp: this.getCurrentTime(),
    });
  }
}