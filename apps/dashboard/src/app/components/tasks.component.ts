import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TaskService, Task } from '../services/task.service';
import { AuthService } from '../services/auth.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-tasks',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tasks-container" [class.dark-mode]="isDarkMode">
      <div class="tasks-header">
        <h2>My Tasks</h2>
        <div class="header-buttons">
          <button (click)="toggleDarkMode()" class="btn-theme" [title]="isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
            {{ isDarkMode ? '☀️' : '🌙' }}
          </button>
          <button *ngIf="canViewAuditLogs()" (click)="viewAuditLogs()" class="btn-audit">View Audit Logs</button>
          <button (click)="logout()" class="btn-secondary">Logout</button>
        </div>
      </div>

      <div class="filters">
        <button (click)="filterByType(null)" [class.active]="!selectedType" class="filter-btn">All</button>
        <button (click)="filterByType('Work')" [class.active]="selectedType === 'Work'" class="filter-btn">Work</button>
        <button (click)="filterByType('Personal')" [class.active]="selectedType === 'Personal'" class="filter-btn">Personal</button>
      </div>

      <div class="chart-container" *ngIf="filteredTasks.length > 0">
        <h3>Task Status Distribution</h3>
        <canvas #statusChart></canvas>
      </div>
  
      <div class="tasks-list">
        <div *ngIf="filteredTasks.length === 0" class="no-tasks">
          No tasks yet. Create one to get started!
        </div>
        
        <div *ngFor="let task of filteredTasks" class="task-card" [class.completed]="task.status === 'completed'">
          <div class="task-header">
            <h3>{{ task.title }}</h3>
            <div class="badges">
              <span class="type-badge" [class]="task.type.toLowerCase()">{{ task.type }}</span>
              <span class="status-badge" [class]="task.status">{{ task.status }}</span>
            </div>
          </div>
          <p>{{ task.description }}</p>
          <div class="task-actions">
            <button (click)="editTask(task)" class="btn-small">Edit</button>
            <button (click)="deleteTask(task.id)" class="btn-small btn-danger">Delete</button>
          </div>
        </div>
      </div>


      <div class="task-form">
        <h3>{{ editingTask ? 'Edit Task' : 'Create New Task' }}</h3>
        <form (ngSubmit)="onSubmit()">
          <input 
            type="text" 
            [(ngModel)]="taskTitle" 
            name="title" 
            placeholder="Task title"
            required
          />
          <textarea 
            [(ngModel)]="taskDescription" 
            name="description" 
            placeholder="Task description"
            rows="3"
          ></textarea>
          <select [(ngModel)]="taskType" name="type">
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
          </select>
          <select [(ngModel)]="taskStatus" name="status">
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <div class="form-actions">
            <button type="submit" class="btn-primary">
              {{ editingTask ? 'Update Task' : 'Create Task' }}
            </button>
            <button type="button" *ngIf="editingTask" (click)="cancelEdit()" class="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    
    </div>
  `,
  styles: [`
    .tasks-container {
      max-width: 1200px;
      margin: 0 auto;
      transition: background-color 0.3s ease, color 0.3s ease;
    }

    .tasks-container.dark-mode {
      background-color: #1a1a1a;
      color: #e0e0e0;
      min-height: 100vh;
    }

    .dark-mode h2,
    .dark-mode h3 {
      color: #e0e0e0;
    }
    
    .tasks-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    
    .header-buttons {
      display: flex;
      gap: 1rem;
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

    .dark-mode .filter-btn {
      background-color: #2d2d2d;
      border-color: #444;
      color: #e0e0e0;
    }

    .filter-btn:hover {
      background-color: #f5f5f5;
    }

    .dark-mode .filter-btn:hover {
      background-color: #3d3d3d;
    }

    .filter-btn.active {
      background-color: #3498db;
      color: white;
      border-color: #3498db;
    }

    .chart-container {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
      max-width: 400px;
    }

    .dark-mode .chart-container {
      background: #2d2d2d;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    }

    .chart-container h3 {
      margin-top: 0;
      margin-bottom: 1rem;
      color: #2c3e50;
      font-size: 1.1rem;
    }

    .chart-container canvas {
      max-height: 300px;
    }
    
    .task-form {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
    }

    .dark-mode .task-form {
      background: #2d2d2d;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    }
    
    .task-form h3 {
      margin-top: 0;
      color: #2c3e50;
    }
    
    .task-form input,
    .task-form textarea,
    .task-form select {
      width: 100%;
      padding: 0.75rem;
      margin-bottom: 1rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      box-sizing: border-box;
    }

    .dark-mode .task-form input,
    .dark-mode .task-form textarea,
    .dark-mode .task-form select {
      background: #1a1a1a;
      border-color: #444;
      color: #e0e0e0;
    }

    .dark-mode .task-form input::placeholder,
    .dark-mode .task-form textarea::placeholder {
      color: #888;
    }
    
    .form-actions {
      display: flex;
      gap: 1rem;
    }
    
    .tasks-simple-list {
      margin-bottom: 2rem;
      background: white;
      padding: 1rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }

    .tasks-simple-list ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .task-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 0;
      border-bottom: 1px solid #eee;
    }

    .task-item:last-child {
      border-bottom: none;
    }

    .task-name {
      flex: 1;
      margin-right: 1rem;
      color: #2c3e50;
    }

    .tasks-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
    }
    
    .task-card {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      transition: transform 0.2s;
    }

    .dark-mode .task-card {
      background: #2d2d2d;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    }

    .dark-mode .task-card h3 {
      color: #e0e0e0;
    }

    .dark-mode .task-card p {
      color: #b0b0b0;
    }
    
    .task-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.15);
    }
    
    .task-card.completed {
      opacity: 0.7;
    }
    
    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      margin-bottom: 1rem;
    }
    
    .task-header h3 {
      margin: 0;
      color: #2c3e50;
    }

    .badges {
      display: flex;
      gap: 0.5rem;
    }

    .type-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .type-badge.work {
      background-color: #e3f2fd;
      color: #1565c0;
    }

    .type-badge.personal {
      background-color: #f3e5f5;
      color: #6a1b9a;
    }
    
    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }
    
    .status-badge.pending {
      background-color: #fff3cd;
      color: #856404;
    }
    
    .status-badge.in-progress {
      background-color: #cce5ff;
      color: #004085;
    }
    
    .status-badge.completed {
      background-color: #d4edda;
      color: #155724;
    }
    
    .task-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 1rem;
    }
    
    .btn-primary, .btn-secondary, .btn-small, .btn-danger {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
    }
    
    .btn-primary {
      background-color: #3498db;
      color: white;
    }
    
    .btn-primary:hover {
      background-color: #2980b9;
    }
    
    .btn-secondary {
      background-color: #95a5a6;
      color: white;
    }
    
    .btn-secondary:hover {
      background-color: #7f8c8d;
    }
    
    .btn-audit {
      padding: 0.5rem 1rem;
      background-color: #9b59b6;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
    }
    
    .btn-audit:hover {
      background-color: #8e44ad;
    }

    .btn-theme {
      padding: 0.5rem 1rem;
      background-color: #f39c12;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 1.2rem;
      line-height: 1;
    }

    .btn-theme:hover {
      background-color: #e67e22;
    }
    
    .btn-small {
      padding: 0.4rem 0.8rem;
      font-size: 0.85rem;
      background-color: #3498db;
      color: white;
    }
    
    .btn-danger {
      background-color: #e74c3c;
    }
    
    .btn-danger:hover {
      background-color: #c0392b;
    }
    
    .no-tasks {
      text-align: center;
      padding: 3rem;
      color: #7f8c8d;
      font-size: 1.1rem;
    }
  `]
})
export class TasksComponent implements OnInit, AfterViewInit {
  @ViewChild('statusChart') statusChartRef!: ElementRef<HTMLCanvasElement>;
  private chart: Chart | null = null;
  
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  taskTitle = '';
  taskDescription = '';
  taskStatus = 'pending';
  taskType = 'Work';
  editingTask: Task | null = null;
  selectedType: string | null = null;
  isDarkMode = false;

  constructor(
    private taskService: TaskService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    // Load dark mode preference from localStorage
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode) {
      this.isDarkMode = JSON.parse(savedDarkMode);
    }
  }

  ngAfterViewInit(): void {
    // Chart will be created after first data load
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('darkMode', JSON.stringify(this.isDarkMode));
  }

  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (response) => {
        this.tasks = response.tasks || [];
        this.applyFilter();
      },
      error: (err) => {
        console.error('Failed to load tasks', err);
      }
    });
  }

  filterByType(type: string | null): void {
    this.selectedType = type;
    this.applyFilter();
  }

  applyFilter(): void {
    if (!this.selectedType) {
      this.filteredTasks = this.tasks;
    } else {
      this.filteredTasks = this.tasks.filter(task => task.type === this.selectedType);
    }
    this.updateChart();
  }

  updateChart(): void {
    if (!this.statusChartRef?.nativeElement) {
      return;
    }

    const statusCounts = {
      pending: 0,
      'in-progress': 0,
      completed: 0
    };

    this.filteredTasks.forEach(task => {
      if (task.status in statusCounts) {
        statusCounts[task.status as keyof typeof statusCounts]++;
      }
    });

    const data = {
      labels: ['Pending', 'In Progress', 'Completed'],
      datasets: [{
        data: [statusCounts.pending, statusCounts['in-progress'], statusCounts.completed],
        backgroundColor: [
          '#FFC107',  // Yellow for pending
          '#2196F3',  // Blue for in-progress
          '#4CAF50'   // Green for completed
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }]
    };

    const config: ChartConfiguration = {
      type: 'pie',
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              font: {
                size: 12
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.parsed || 0;
                const total = context.dataset.data.filter((v): v is number => typeof v === 'number').reduce((a: number, b: number) => a + b, 0);
                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
                return `${label}: ${value} (${percentage}%)`;
              }
            }
          }
        }
      }
    };

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(this.statusChartRef.nativeElement, config);
  }

  onSubmit(): void {
    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, {
        title: this.taskTitle,
        description: this.taskDescription,
        status: this.taskStatus,
        type: this.taskType
      }).subscribe({
        next: () => {
          this.loadTasks();
          this.resetForm();
        },
        error: (err) => {
          console.error('Failed to update task', err);
        }
      });
    } else {
      this.taskService.createTask(this.taskTitle, this.taskDescription, this.taskStatus, this.taskType).subscribe({
        next: () => {
          this.loadTasks();
          this.resetForm();
        },
        error: (err) => {
          console.error('Failed to create task', err);
        }
      });
    }
  }

  editTask(task: Task): void {
    this.editingTask = task;
    this.taskTitle = task.title;
    this.taskDescription = task.description;
    this.taskStatus = task.status;
    this.taskType = task.type;
  }

  cancelEdit(): void {
    this.resetForm();
  }

  deleteTask(id: string): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id).subscribe({
        next: () => {
          this.loadTasks();
        },
        error: (err) => {
          console.error('Failed to delete task', err);
        }
      });
    }
  }

  resetForm(): void {
    this.taskTitle = '';
    this.taskDescription = '';
    this.taskStatus = 'pending';
    this.taskType = 'Work';
    this.editingTask = null;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  canViewAuditLogs(): boolean {
    const permission = this.authService.getUserPermission();
    return permission === 'Admin' || permission === 'Owner';
  }

  viewAuditLogs(): void {
    this.router.navigate(['/audit-logs']);
  }
}
