import { Component } from '@angular/core';
import { ChartColumnBig, CircleCheckBig, Languages, LocateFixedIcon, LucideAngularModule, Mail, NotebookText, Phone, Star, Target, VenusAndMars } from 'lucide-angular';
import { ReviewEmployer } from '../review-employer/review-employer';

@Component({
  selector: 'app-employer-details',
  imports: [LucideAngularModule, ReviewEmployer],
  templateUrl: './employer-details.html',
  styleUrl: './employer-details.css'
})
export class EmployerDetails {
readonly Star = Star;
  readonly Location = LocateFixedIcon;
  readonly Languages = Languages;
  readonly Gender = VenusAndMars;
  readonly Email = Mail;
  readonly Phone = Phone;
  readonly Target = Target;
  readonly Stats = ChartColumnBig;
  readonly Completed = CircleCheckBig;
  readonly Queue = NotebookText;
}
