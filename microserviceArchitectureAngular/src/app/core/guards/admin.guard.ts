import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    const user = this.authService.getCurrentUser();
    
    if (user && user.role === UserRole.ADMIN) {
      return true;
    }
    
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/admin/login'], { 
        queryParams: { returnUrl: state.url } 
      });
    } else {
      // User is logged in but not an admin
      this.router.navigate(['/']);
    }
    
    return false;
  }
}
