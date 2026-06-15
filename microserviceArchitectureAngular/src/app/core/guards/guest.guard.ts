import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class GuestGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    if (!this.authService.isLoggedIn()) {
      return true;
    }
    
    // User is logged in - redirect based on role and current route
    const user = this.authService.getCurrentUser();
    const isOwnerRoute = state.url.startsWith('/restaurant-owner');
    const isAdminRoute = state.url.startsWith('/admin');
    
    if (user?.role === UserRole.ADMIN) {
      // Admin trying to access login pages - redirect to admin dashboard
      this.router.navigate(['/admin/orders']);
    } else if (user?.role === UserRole.RESTAURANT_OWNER && isOwnerRoute) {
      // Owner trying to access owner login/register - redirect to owner dashboard
      this.router.navigate(['/restaurant-owner/dashboard']);
    } else if (user?.role === UserRole.RESTAURANT_OWNER) {
      // Owner trying to access customer login/register - redirect to owner dashboard
      this.router.navigate(['/restaurant-owner/dashboard']);
    } else if (isOwnerRoute || isAdminRoute) {
      // Non-owner/non-admin trying to access restricted login - redirect to customer home
      this.router.navigate(['/']);
    } else {
      // Regular user trying to access customer login - redirect to home
      this.router.navigate(['/']);
    }
    
    return false;
  }
}
