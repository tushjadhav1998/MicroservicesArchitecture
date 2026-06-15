import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Restaurant, MenuItem, CreateRestaurantRequest, CreateMenuItemRequest } from '../models/restaurant.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OwnerRestaurantService {
  private baseUrl = `${environment.apiUrl}/restaurants`;

  constructor(private http: HttpClient) {}

  // Restaurant CRUD for owners
  getMyRestaurants(ownerId: number): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(`${this.baseUrl}/owner/${ownerId}`);
  }

  createRestaurant(ownerId: number, request: CreateRestaurantRequest): Observable<Restaurant> {
    return this.http.post<Restaurant>(`${this.baseUrl}/owner/${ownerId}`, request);
  }

  updateRestaurant(restaurantId: number, ownerId: number, request: Partial<CreateRestaurantRequest>): Observable<Restaurant> {
    return this.http.put<Restaurant>(`${this.baseUrl}/${restaurantId}/owner/${ownerId}`, request);
  }

  deleteRestaurant(restaurantId: number, ownerId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${restaurantId}/owner/${ownerId}`);
  }

  toggleRestaurantStatus(restaurantId: number, ownerId: number): Observable<Restaurant> {
    return this.http.patch<Restaurant>(`${this.baseUrl}/${restaurantId}/owner/${ownerId}/toggle-status`, {});
  }

  // Menu CRUD for owners
  getMenuItems(restaurantId: number): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.baseUrl}/${restaurantId}/menu`);
  }

  addMenuItem(restaurantId: number, ownerId: number, request: CreateMenuItemRequest): Observable<MenuItem> {
    return this.http.post<MenuItem>(`${this.baseUrl}/${restaurantId}/owner/${ownerId}/menu`, request);
  }

  updateMenuItem(menuItemId: number, ownerId: number, request: Partial<CreateMenuItemRequest> & { isAvailable?: boolean }): Observable<MenuItem> {
    return this.http.put<MenuItem>(`${this.baseUrl}/menu/${menuItemId}/owner/${ownerId}`, request);
  }

  deleteMenuItem(menuItemId: number, ownerId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/menu/${menuItemId}/owner/${ownerId}`);
  }
}
