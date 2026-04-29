import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AddComponent } from './pages/add/add.component';
import { ListComponent } from './pages/list/list.component';
import { LearnComponent } from './pages/learn/learn.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'add', component: AddComponent },
  { path: 'list/:type', component: ListComponent },
  { path: 'learn', component: LearnComponent },
  { path: '**', redirectTo: '' }
];
