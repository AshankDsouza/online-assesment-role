import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface AuditLog {
  id: string;
  entityName: string;
  entityId: string;
  action: string;
  oldValues?: any;
  newValues?: any;
  userId?: string;
  createdAt: string;
}

export interface AuditLogsResponse {
  logs: AuditLog[];
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuditLogService {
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

  getAuditLogs(entityName?: string, action?: string, limit?: number): Observable<AuditLogsResponse> {
    let url = `${environment.apiUrl}/audit-logs?`;
    if (entityName) url += `entityName=${entityName}&`;
    if (action) url += `action=${action}&`;
    if (limit) url += `limit=${limit}`;
    
    return this.http.get<AuditLogsResponse>(url, {
      headers: this.getHeaders()
    });
  }
}
