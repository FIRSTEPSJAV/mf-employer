import { Component } from '@angular/core';
import { ArrowDown, LucideAngularModule, Plus, Search } from 'lucide-angular';
import { EmployerCard } from '../employer-card/employer-card';

@Component({
  selector: 'app-employers',
  imports: [LucideAngularModule, EmployerCard],
  templateUrl: './employers.html',
  styleUrl: './employers.css'
})
export class Employers {
readonly Search = Search;
  readonly Plus = Plus;
  readonly ArrowDown = ArrowDown;
}
