import { Component } from '@angular/core';
import { LucideAngularModule, Star } from 'lucide-angular';

@Component({
  selector: 'app-review-employer',
  imports: [LucideAngularModule],
  templateUrl: './review-employer.html',
  styleUrl: './review-employer.css'
})
export class ReviewEmployer {
  readonly Star = Star;

}
