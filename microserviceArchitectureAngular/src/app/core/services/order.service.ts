import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Order, CreateOrderRequest, OrderStatus } from '../models/order.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private baseUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  /**
   * Generates a unique idempotency key to prevent duplicate orders.
   * Uses crypto.randomUUID() for secure random generation.
   */
  generateIdempotencyKey(): string {
    return crypto.randomUUID();
  }

  createOrder(request: CreateOrderRequest): Observable<Order> {
    // Ensure idempotency key is present
    if (!request.idempotencyKey) {
      request = { ...request, idempotencyKey: this.generateIdempotencyKey() };
    }

    const alternateRequest = {
      ...request,
      orderItems: request.items
    };

    const createEndpoint = `${this.baseUrl}/create`;

    return this.http.post<Order>(this.baseUrl, request).pipe(
      catchError((primaryError: HttpErrorResponse) => {
        // Common integration differences:
        // 1) Payload key: items vs orderItems
        // 2) Endpoint: /orders vs /orders/create
        return this.http.post<Order>(this.baseUrl, alternateRequest).pipe(
          catchError(() => this.http.post<Order>(createEndpoint, request)),
          catchError(() => this.http.post<Order>(createEndpoint, alternateRequest)),
          catchError(() => throwError(() => primaryError))
        );
      })
    );
  }

  getOrderById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}/${id}`);
  }

  getUserOrders(userId: number): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.baseUrl}/user/${userId}`);
  }

  getRestaurantOrders(restaurantId: number): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.baseUrl}/restaurant/${restaurantId}`);
  }

  updateOrderStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${this.baseUrl}/${id}/status?status=${status}`, {});
  }

  /** Accept/Confirm an order (restaurant owner action) */
  acceptOrder(id: number): Observable<Order> {
    return this.updateOrderStatus(id, OrderStatus.CONFIRMED);
  }

  /** Mark order as being prepared */
  startPreparing(id: number): Observable<Order> {
    return this.updateOrderStatus(id, OrderStatus.PREPARING);
  }

  /** Mark order as out for delivery */
  markOutForDelivery(id: number): Observable<Order> {
    return this.updateOrderStatus(id, OrderStatus.OUT_FOR_DELIVERY);
  }

  /** Mark order as delivered */
  markDelivered(id: number): Observable<Order> {
    return this.updateOrderStatus(id, OrderStatus.DELIVERED);
  }

  /** Cancel an order */
  cancelOrder(id: number): Observable<Order> {
    return this.updateOrderStatus(id, OrderStatus.CANCELLED);
  }

  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.baseUrl);
  }
}
