import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>{{ isLogin ? 'Login' : 'Register' }}</h2>
        
        <form (ngSubmit)="onSubmit()">
          <div class="form-group" *ngIf="!isLogin">
            <label>Name</label>
            <input 
              type="text" 
              [(ngModel)]="name" 
              name="name" 
              required
              placeholder="Enter your name"
            />
          </div>
          
          <div class="form-group" *ngIf="!isLogin">
            <label>Role</label>
            <select 
              [(ngModel)]="permissionType" 
              name="permissionType" 
              required
            >
              <option value="Viewer">Viewer</option>
              <option value="Owner">Owner</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          
          <div class="form-group" *ngIf="!isLogin">
            <label>Organization</label>
            <select 
              [(ngModel)]="organization" 
              name="organization" 
              required
            >
              <option value="IT department">IT Department</option>
              <option value="HR department">HR Department</option>
              <option value="AppDev department">AppDev Department</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <input 
              type="email" 
              [(ngModel)]="email" 
              name="email" 
              required
              placeholder="Enter your email"
            />
          </div>
          
          <div class="form-group">
            <label>Password</label>
            <input 
              type="password" 
              [(ngModel)]="password" 
              name="password" 
              required
              placeholder="Enter your password"
            />
          </div>
          
          <div class="error" *ngIf="error">{{ error }}</div>
          
          <button type="submit" class="btn-primary">
            {{ isLogin ? 'Login' : 'Register' }}
          </button>
        </form>
        
        <div class="toggle">
          <button (click)="toggleMode()" class="btn-link">
            {{ isLogin ? 'Need an account? Register' : 'Already have an account? Login' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 200px);
    }
    
    .auth-card {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      width: 100%;
      max-width: 400px;
    }
    
    h2 {
      margin-top: 0;
      color: #2c3e50;
    }
    
    .form-group {
      margin-bottom: 1rem;
    }
    
    label {
      display: block;
      margin-bottom: 0.5rem;
      color: #555;
      font-weight: 500;
    }
    
    input {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      box-sizing: border-box;
    }
    
    select {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      box-sizing: border-box;
      background-color: white;
      cursor: pointer;
    }
    
    input:focus,
    select:focus {
      outline: none;
      border-color: #3498db;
    }
    
    .btn-primary {
      width: 100%;
      padding: 0.75rem;
      background-color: #3498db;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      margin-top: 1rem;
    }
    
    .btn-primary:hover {
      background-color: #2980b9;
    }
    
    .toggle {
      text-align: center;
      margin-top: 1rem;
    }
    
    .btn-link {
      background: none;
      border: none;
      color: #3498db;
      cursor: pointer;
      text-decoration: underline;
    }
    
    .error {
      color: #e74c3c;
      margin-top: 1rem;
      padding: 0.5rem;
      background-color: #fadbd8;
      border-radius: 4px;
    }
  `]
})
export class LoginComponent {
  isLogin = true;
  email = '';
  password = '';
  name = '';
  permissionType = 'Viewer';
  organization = 'IT department';
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  toggleMode(): void {
    this.isLogin = !this.isLogin;
    this.error = '';
  }

  onSubmit(): void {
    this.error = '';
    
    if (this.isLogin) {
      this.authService.login(this.email, this.password).subscribe({
        next: () => {
          this.router.navigate(['/tasks']);
        },
        error: (err) => {
          this.error = err.error?.error || 'Login failed';
        }
      });
    } else {
      this.authService.register(this.email, this.password, this.name, this.permissionType, this.organization).subscribe({
        next: () => {
          this.router.navigate(['/tasks']);
        },
        error: (err) => {
          this.error = err.error?.error || 'Registration failed';
        }
      });
    }
  }
}
