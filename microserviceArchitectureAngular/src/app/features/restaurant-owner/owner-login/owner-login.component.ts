import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-owner-login',
  templateUrl: './owner-login.component.html',
  styleUrls: ['./owner-login.component.scss']
})
export class OwnerLoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  returnUrl = '/restaurant-owner/dashboard';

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

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/restaurant-owner/dashboard';
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.isLoading) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Validate returnUrl to prevent open redirect attacks
    const safeReturnUrl = this.sanitizeReturnUrl(this.returnUrl);

    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        if (response.user.role !== UserRole.RESTAURANT_OWNER) {
          this.errorMessage = 'This login is for restaurant owners only. Please use customer login.';
          this.authService.logout();
          this.isLoading = false;
          return;
        }
        localStorage.setItem('ownerId', response.user.id.toString());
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
    // Only allow relative URLs starting with /restaurant-owner
    if (!url || !url.startsWith('/restaurant-owner')) {
      return '/restaurant-owner/dashboard';
    }
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//')) {
      return '/restaurant-owner/dashboard';
    }
    return url;
  }

  get f() {
    return this.loginForm.controls;
  }
}
