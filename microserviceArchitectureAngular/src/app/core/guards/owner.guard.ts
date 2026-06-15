import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class OwnerGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    const user = this.authService.getCurrentUser();
    
    if (user && user.role === UserRole.RESTAURANT_OWNER) {
      return true;
    }
    
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/restaurant-owner/login'], { 
        queryParams: { returnUrl: state.url } 
      });
    } else {
      // User is logged in but not a restaurant owner
      this.router.navigate(['/']);
    }
    
    return false;
  }
}
