import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuditLogService, AuditLog } from '../services/audit-log.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-audit-logs',
  imports: [CommonModule],
  template: `
    <div class="audit-logs-container">
      <div class="audit-logs-header">
        <h2>Audit Logs</h2>
        <button (click)="goBack()" class="btn-secondary">Back to Tasks</button>
      </div>

      <div class="filters">
        <button (click)="filterByAction(null)" [class.active]="!selectedAction" class="filter-btn">All</button>
        <button (click)="filterByAction('INSERT')" [class.active]="selectedAction === 'INSERT'" class="filter-btn">Insert</button>
        <button (click)="filterByAction('UPDATE')" [class.active]="selectedAction === 'UPDATE'" class="filter-btn">Update</button>
        <button (click)="filterByAction('DELETE')" [class.active]="selectedAction === 'DELETE'" class="filter-btn">Delete</button>
      </div>

      <div *ngIf="loading" class="loading">Loading audit logs...</div>
      <div *ngIf="error" class="error">{{ error }}</div>

      <div *ngIf="!loading && !error" class="logs-container">
        <div *ngIf="auditLogs.length === 0" class="no-logs">
          No audit logs found.
        </div>
        
        <div *ngFor="let log of auditLogs" class="log-card">
          <div class="log-header">
            <span class="action-badge" [class]="log.action.toLowerCase()">{{ log.action }}</span>
            <span class="entity-name">{{ log.entityName }}</span>
            <span class="timestamp">{{ formatDate(log.createdAt) }}</span>
          </div>
          <div class="log-details">
            <div class="log-field">
              <strong>Entity ID:</strong> {{ log.entityId }}
            </div>
            <div class="log-field" *ngIf="log.userId">
              <strong>User ID:</strong> {{ log.userId }}
            </div>
            <div class="log-field" *ngIf="log.oldValues">
              <strong>Old Values:</strong>
              <pre>{{ formatJSON(log.oldValues) }}</pre>
            </div>
            <div class="log-field" *ngIf="log.newValues">
              <strong>New Values:</strong>
              <pre>{{ formatJSON(log.newValues) }}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .audit-logs-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }
    
    .audit-logs-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .filters {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 2rem;
    }

    .filter-btn {
      padding: 0.5rem 1rem;
      border: 1px solid #ddd;
      background-color: white;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
    }

    .filter-btn:hover {
      background-color: #f5f5f5;
    }

    .filter-btn.active {
      background-color: #3498db;
      color: white;
      border-color: #3498db;
    }
    
    .logs-container {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .log-card {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .log-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #eee;
    }
    
    .action-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .action-badge.insert {
      background-color: #d4edda;
      color: #155724;
    }
    
    .action-badge.update {
      background-color: #cce5ff;
      color: #004085;
    }
    
    .action-badge.delete {
      background-color: #f8d7da;
      color: #721c24;
    }
    
    .entity-name {
      font-weight: 600;
      color: #2c3e50;
    }
    
    .timestamp {
      margin-left: auto;
      color: #7f8c8d;
      font-size: 0.9rem;
    }
    
    .log-details {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .log-field {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .log-field strong {
      color: #555;
      font-size: 0.9rem;
    }
    
    pre {
      background-color: #f5f5f5;
      padding: 1rem;
      border-radius: 4px;
      overflow-x: auto;
      margin: 0;
      font-size: 0.85rem;
      line-height: 1.5;
    }
    
    .btn-secondary {
      padding: 0.5rem 1rem;
      background-color: #95a5a6;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
    }
    
    .btn-secondary:hover {
      background-color: #7f8c8d;
    }
    
    .loading, .error, .no-logs {
      text-align: center;
      padding: 3rem;
      color: #7f8c8d;
      font-size: 1.1rem;
    }
    
    .error {
      color: #e74c3c;
    }
  `]
})
export class AuditLogsComponent implements OnInit {
  auditLogs: AuditLog[] = [];
  loading = false;
  error = '';
  selectedAction: string | null = null;

  constructor(
    private auditLogService: AuditLogService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadAuditLogs();
  }

  loadAuditLogs(): void {
    this.loading = true;
    this.error = '';
    
    this.auditLogService.getAuditLogs(undefined, this.selectedAction || undefined, 100).subscribe({
      next: (response) => {
        this.auditLogs = response.logs || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load audit logs', err);
        this.error = err.error?.error || 'Failed to load audit logs';
        this.loading = false;
      }
    });
  }

  filterByAction(action: string | null): void {
    this.selectedAction = action;
    this.loadAuditLogs();
  }

  formatJSON(obj: any): string {
    return JSON.stringify(obj, null, 2);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString();
  }

  goBack(): void {
    this.router.navigate(['/tasks']);
  }
}
