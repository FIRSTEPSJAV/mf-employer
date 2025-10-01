import { Component } from '@angular/core';
import { LucideAngularModule, Star } from 'lucide-angular';

@Component({
  selector: 'app-employer-card',
  imports: [LucideAngularModule],
  templateUrl: './employer-card.html',
  styleUrl: './employer-card.css'
})
export class EmployerCard {
readonly Star = Star;
}
