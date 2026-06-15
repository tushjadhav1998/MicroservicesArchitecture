import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { OwnerGuard } from '../../core/guards/owner.guard';
import { GuestGuard } from '../../core/guards/guest.guard';

// Components
import { OwnerLoginComponent } from './owner-login/owner-login.component';
import { OwnerRegisterComponent } from './owner-register/owner-register.component';
import { OwnerLayoutComponent } from './owner-layout/owner-layout.component';
import { OwnerDashboardComponent } from './owner-dashboard/owner-dashboard.component';
import { RestaurantFormComponent } from './restaurant-form/restaurant-form.component';
import { MenuManagementComponent } from './menu-management/menu-management.component';
import { MenuItemFormComponent } from './menu-item-form/menu-item-form.component';
import { OwnerOrdersComponent } from './owner-orders/owner-orders.component';

const routes: Routes = [
  { path: 'login', component: OwnerLoginComponent, canActivate: [GuestGuard] },
  { path: 'register', component: OwnerRegisterComponent, canActivate: [GuestGuard] },
  {
    path: '',
    component: OwnerLayoutComponent,
    canActivate: [OwnerGuard],
    children: [
      { path: 'dashboard', component: OwnerDashboardComponent },
      { path: 'orders', component: OwnerOrdersComponent },
      { path: 'restaurants/create', component: RestaurantFormComponent },
      { path: 'restaurants/:id/edit', component: RestaurantFormComponent },
      { path: 'restaurants/:id/menu', component: MenuManagementComponent },
      { path: 'restaurants/:id/menu/add', component: MenuItemFormComponent },
      { path: 'restaurants/:id/menu/:menuId/edit', component: MenuItemFormComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  declarations: [
    OwnerLoginComponent,
    OwnerRegisterComponent,
    OwnerLayoutComponent,
    OwnerDashboardComponent,
    RestaurantFormComponent,
    MenuManagementComponent,
    MenuItemFormComponent,
    OwnerOrdersComponent
  ],
  imports: [
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class RestaurantOwnerModule { }
