import { Routes } from '@angular/router';
import { Employers } from './employers/employers';
import { EmployerDetails } from './employer-details/employer-details';

export const routes: Routes = [
  {
    path: 'employers',
    component: Employers,
  },
  {
    path: 'employers/:id',
    component: EmployerDetails,
  },
];
