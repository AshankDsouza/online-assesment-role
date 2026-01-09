import { Routes } from '@angular/router';
import { LoginComponent } from './components/login.component';
import { TasksComponent } from './components/tasks.component';
import { AuditLogsComponent } from './components/audit-logs.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'tasks', component: TasksComponent },
  { path: 'audit-logs', component: AuditLogsComponent },
];
