import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  type: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskResponse {
  tasks?: Task[];
  task?: Task;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getTasks(): Observable<TaskResponse> {
    return this.http.get<TaskResponse>(`${environment.apiUrl}/tasks`, {
      headers: this.getHeaders()
    });
  }

  getTask(id: string): Observable<TaskResponse> {
    return this.http.get<TaskResponse>(`${environment.apiUrl}/tasks/${id}`, {
      headers: this.getHeaders()
    });
  }

  createTask(title: string, description: string, status: string = 'pending', type: string = 'Work'): Observable<TaskResponse> {
    return this.http.post<TaskResponse>(
      `${environment.apiUrl}/tasks`,
      { title, description, status, type },
      { headers: this.getHeaders() }
    );
  }

  updateTask(id: string, updates: Partial<Task>): Observable<TaskResponse> {
    return this.http.put<TaskResponse>(
      `${environment.apiUrl}/tasks/${id}`,
      updates,
      { headers: this.getHeaders() }
    );
  }

  deleteTask(id: string): Observable<TaskResponse> {
    return this.http.delete<TaskResponse>(`${environment.apiUrl}/tasks/${id}`, {
      headers: this.getHeaders()
    });
  }
}
