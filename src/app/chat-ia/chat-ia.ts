import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import axios from 'axios';
import { environment } from '../../environments/environment';
import { CommonModule } from '@angular/common';

interface ChatMessage {
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
  isResults?: boolean;
  candidates?: any[];
}

interface CandidateResult {
  user_id: string;
  file_url: string;
  distance: number;
}

interface Profile {
  id: number;
  user: {
    id: number;
    username: string;
    name: string;
    email: string;
    phoneNumber: string;
    role: string;
  };
  skills: Array<{
    id: number;
    name: string;
    proficiency: string;
  }>;
  languages: Array<{
    id: number;
    name: string;
    proficiency: string;
  }>;
  experiences: Array<{
    id: number;
    title: string;
    entity: string;
    description: string;
    location: string;
  }>;
  educations: Array<{
    id: number;
    institution: string;
    title: string;
    description: string;
  }>;
  certificates: Array<{
    id: number;
    name: string;
    issuer: string;
    description: string;
  }>;
  cvurl: string;
}

@Component({
  selector: 'app-chat-ia',
  imports: [CommonModule, RouterModule],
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
  profiles: Profile[] = [];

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

  async ngOnInit() {
    try {
      const response = await axios.get(`${environment.apiUrl}/api/ms-profiles/profile/all`);
      this.profiles = response.data;
      console.log('Perfiles cargados:', this.profiles);
    } catch (error) {
      console.error('Error al obtener los perfiles:', error);
    }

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

  // Métodos auxiliares para el template
  formatLanguages(languages: any[]): string {
    if (!languages || languages.length === 0) {
      return 'No especificados';
    }
    return languages.map(lang => `${lang.name} (${lang.proficiency})`).join(', ');
  }

  formatTopSkills(skills: any[]): string {
    if (!skills || skills.length === 0) {
      return 'No especificadas';
    }
    return skills.slice(0, 3).map(skill => skill.name).join(', ');
  }

  getEducation(educations: any[]): string {
    if (!educations || educations.length === 0) {
      return 'No especificada';
    }
    return educations[0]?.institution || 'No especificada';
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
        '5) ¿Por cuántos meses necesitas' +
          (this.profilesCount === 1 ? ' el perfil?' : ' los perfiles?'),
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

      // Agregar mensaje de resultados con candidatos
      this.addResultsMessage(results, response.data.results);
    } catch (error: any) {
      console.error('❌ Error al hacer consulta:', error);
      this.addMessage(`⚠️ Error al procesar la solicitud: ${error.message}`, 'ai');
      this.addMessage(results, 'ai');
    }

    this.isCompleted = true;
  }

  addResultsMessage(resultsText: string, candidates: CandidateResult[]) {
    const sortedCandidates = candidates.sort((a, b) => a.distance - b.distance);
    
    this.chatMessages.push({
      text: resultsText,
      sender: 'ai',
      timestamp: this.getCurrentTime(),
      isResults: true,
      candidates: sortedCandidates.map(candidate => ({
        ...candidate,
        profile: this.getProfileByUserId(candidate.user_id),
        similarityPercent: this.calculateSimilarityPercent(candidate.distance)
      }))
    });
  }

  getProfileByUserId(userId: string): Profile | null {
    const userIdNum = parseInt(userId);
    return this.profiles.find((profile) => profile.user.id === userIdNum) || null;
  }

  calculateSimilarityPercent(distance: number): number {
    const similarityPercent = Math.max(0, 100 - distance * 100);
    return Math.round(similarityPercent * 10) / 10;
  }

  extractFileName(fileUrl: string): string {
    const parts = fileUrl.split('/');
    return parts[parts.length - 1] || 'CV.pdf';
  }

  viewProfile(userId: string) {
    this.router.navigate(['/freelancers', userId]);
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

    this.chatMessages = [
      {
        text: '¡Perfecto! Comencemos con una nueva búsqueda.',
        sender: 'ai',
        timestamp: this.getCurrentTime(),
      },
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