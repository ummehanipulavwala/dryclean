import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';
import { ToastService } from '../toast.service';

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './signin.component.html',
  styleUrls: ['./signin.component.css']
})
export class SigninComponent {
  signinForm: FormGroup;
  submitted = false;
  loading = false;
  hidePassword = true;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private toastService: ToastService
  ) {
    this.signinForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/admin/customers']);
    }
  }

  // Convenience getter for easy access to form fields
  get f() { return this.signinForm.controls; }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  onSubmit() {
    this.submitted = true;

    if (this.signinForm.invalid) {
      return;
    }

    this.loading = true;
    this.authService.login(this.signinForm.value).subscribe({
      next: (response) => {
        console.log('Login successful', response);
        this.loading = false;

        // Navigation after successful login based on role
        this.toastService.success('Login successful! Welcome back.');
        if (response.data && response.data.user && response.data.user.role === 'Admin') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/admin/customers']);
        }
      },
      error: (err) => {
        console.error('Login failed:', err);
        this.loading = false;
        const errorMessage = err.error?.message || 'Invalid email or password. Please try again.';
        this.toastService.error(errorMessage);
      }
    });
  }
}
