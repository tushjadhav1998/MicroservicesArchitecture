import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.scss']
})
export class AdminLoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  returnUrl = '/admin/orders';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/admin/orders';
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.isLoading) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const safeReturnUrl = this.sanitizeReturnUrl(this.returnUrl);

    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        if (response.user.role !== UserRole.ADMIN) {
          this.errorMessage = 'Access denied. This portal is for administrators only.';
          this.authService.logout();
          this.isLoading = false;
          return;
        }
        this.isLoading = false;
        this.router.navigateByUrl(safeReturnUrl);
      },
      error: (error) => {
        this.errorMessage = error.message || 'Login failed. Please check your credentials.';
        this.isLoading = false;
      }
    });
  }

  private sanitizeReturnUrl(url: string): string {
    if (!url || !url.startsWith('/admin')) {
      return '/admin/orders';
    }
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//')) {
      return '/admin/orders';
    }
    return url;
  }

  get f() {
    return this.loginForm.controls;
  }
}
