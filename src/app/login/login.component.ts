import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LoginService } from '../services/login.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';
  showPassword: boolean = false;
  isLoading: boolean = false;
  showForgotModal: boolean = false;
  forgotPasswordId: string = '';

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      customerId: ['', Validators.required],
      password: ['', Validators.required],
      rememberMe: [false]
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  showForgotPassword(): void {
    this.showForgotModal = true;
  }

  closeForgotPassword(): void {
    this.showForgotModal = false;
    this.forgotPasswordId = '';
  }

  resetPassword(): void {
    if (this.forgotPasswordId.trim()) {
      // Here you would typically call a service to handle password reset
      console.log('Password reset requested for:', this.forgotPasswordId);
      
      // Simulate API call
      this.isLoading = true;
      setTimeout(() => {
        this.isLoading = false;
        this.closeForgotPassword();
        // You could show a success message here
        alert('Password reset link has been sent to your registered email.');
      }, 2000);
    }
  }

  onLogin(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const { customerId, password } = this.loginForm.value;
      console.log('🔑 Attempting login with:', { customerId, password });
      
      this.loginService.login(customerId, password).subscribe(
        (res) => {
          this.isLoading = false;
          console.log('🔥 Full response:', res.result);

          const result = res.result;
          
          console.log('✅ Extracted OUTPUT:', result);

          if (result?.trim() === 'Login successful.') {
            localStorage.setItem('customerId', customerId);
            this.router.navigate(['/dashboard']);
          } else {
            this.errorMessage = 'Invalid Customer ID or Password.';
          }
        },
        (error) => {
          this.isLoading = false;
          console.error('❌ Server error:', error);
          this.errorMessage = 'Server error. Please try again.';
        }
      );
    } else {
      this.errorMessage = 'All fields are required.';
    }
  }
}
