import { Routes } from '@angular/router';
import { Employers } from './employers/employers';
import { EmployerDetails } from './employer-details/employer-details';
import { ChatIa } from './chat-ia/chat-ia';

export const routes: Routes = [
  {
    path: 'employers',
    component: Employers,
  },
  {
    path: 'employers/:id',
    component: EmployerDetails,
  },
  {
    path: 'chat-ia',
    component: ChatIa,
  },
];
