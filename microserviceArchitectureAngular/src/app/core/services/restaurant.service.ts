import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Restaurant, MenuItem, CreateRestaurantRequest, CreateMenuItemRequest } from '../models/restaurant.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  private baseUrl = `${environment.apiUrl}/restaurants`;

  constructor(private http: HttpClient) {}

  getAllRestaurants(): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(this.baseUrl);
  }

  getRestaurantById(id: number): Observable<Restaurant> {
    return this.http.get<Restaurant>(`${this.baseUrl}/${id}`);
  }

  createRestaurant(request: CreateRestaurantRequest): Observable<Restaurant> {
    return this.http.post<Restaurant>(this.baseUrl, request);
  }

  updateRestaurant(id: number, request: Partial<CreateRestaurantRequest>): Observable<Restaurant> {
    return this.http.put<Restaurant>(`${this.baseUrl}/${id}`, request);
  }

  deleteRestaurant(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getMenuItems(restaurantId: number): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.baseUrl}/${restaurantId}/menu`);
  }

  getMenuItemById(id: number): Observable<MenuItem> {
    return this.http.get<MenuItem>(`${this.baseUrl}/menu/${id}`);
  }

  addMenuItem(restaurantId: number, request: CreateMenuItemRequest): Observable<MenuItem> {
    return this.http.post<MenuItem>(`${this.baseUrl}/${restaurantId}/menu`, request);
  }

  updateMenuItem(restaurantId: number, menuItemId: number, request: Partial<CreateMenuItemRequest>): Observable<MenuItem> {
    return this.http.put<MenuItem>(`${this.baseUrl}/${restaurantId}/menu/${menuItemId}`, request);
  }

  deleteMenuItem(restaurantId: number, menuItemId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${restaurantId}/menu/${menuItemId}`);
  }

  searchRestaurants(query: string): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(`${this.baseUrl}?search=${encodeURIComponent(query)}`);
  }

  getRestaurantsByCuisine(cuisine: string): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(`${this.baseUrl}?cuisine=${encodeURIComponent(cuisine)}`);
  }
}
