import { Injectable, OnDestroy } from '@angular/core';
import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { Order } from '../models/order.model';
import { environment } from '../../../environments/environment';

/**
 * WebSocket service for real-time order updates.
 * Uses native WebSocket with STOMP protocol over SockJS fallback.
 */
@Injectable({ providedIn: 'root' })
export class WebSocketService implements OnDestroy {
  private stompClient: any = null;
  private connectionStatus = new BehaviorSubject<boolean>(false);
  private orderUpdates = new Subject<Order>();
  private newOrders = new Subject<Order>();
  private subscriptions: any[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;

  connectionStatus$ = this.connectionStatus.asObservable();
  orderUpdates$ = this.orderUpdates.asObservable();
  newOrders$ = this.newOrders.asObservable();

  constructor() {
    // Load SockJS and STOMP dynamically
    this.loadDependencies();
  }

  private async loadDependencies(): Promise<void> {
    // SockJS and STOMP will be loaded via script tags or npm packages
    // For now, we'll use a simpler approach with native WebSocket
  }

  /**
   * Connect to WebSocket server.
   * @param userId - Current user's ID for subscribing to user-specific updates
   * @param restaurantId - Optional restaurant ID for restaurant owner subscriptions
   */
  connect(userId: number, restaurantId?: number): void {
    if (this.stompClient && this.stompClient.connected) {
      console.log('WebSocket already connected');
      return;
    }

    const wsUrl = this.getWebSocketUrl();
    console.log('Connecting to WebSocket:', wsUrl);

    try {
      // Use SockJS for better browser compatibility
      const socket = new (window as any).SockJS(wsUrl);
      this.stompClient = (window as any).Stomp.over(socket);
      
      // Disable debug logging in production
      if (environment.production) {
        this.stompClient.debug = null;
      }

      this.stompClient.connect({}, 
        () => this.onConnected(userId, restaurantId),
        (error: any) => this.onError(error)
      );
    } catch (error) {
      console.error('WebSocket connection error:', error);
      this.scheduleReconnect(userId, restaurantId);
    }
  }

  private getWebSocketUrl(): string {
    // Use the API URL but replace http with ws
    const apiUrl = environment.apiUrl;
    return apiUrl.replace('/api', '/ws/orders');
  }

  private onConnected(userId: number, restaurantId?: number): void {
    console.log('WebSocket connected');
    this.connectionStatus.next(true);
    this.reconnectAttempts = 0;

    // Subscribe to user-specific order updates
    this.subscribeToUserOrders(userId);

    // Subscribe to restaurant orders if restaurant owner
    if (restaurantId) {
      this.subscribeToRestaurantOrders(restaurantId);
    }
  }

  private onError(error: any): void {
    console.error('WebSocket error:', error);
    this.connectionStatus.next(false);
    this.scheduleReconnect();
  }

  private scheduleReconnect(userId?: number, restaurantId?: number): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Scheduling reconnect attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
      
      setTimeout(() => {
        if (userId) {
          this.connect(userId, restaurantId);
        }
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnect attempts reached');
    }
  }

  private subscribeToUserOrders(userId: number): void {
    const subscription = this.stompClient.subscribe(
      `/topic/orders/user/${userId}`,
      (message: any) => {
        const order = JSON.parse(message.body) as Order;
        console.log('Received order update:', order);
        this.orderUpdates.next(order);
      }
    );
    this.subscriptions.push(subscription);
  }

  private subscribeToRestaurantOrders(restaurantId: number): void {
    // Subscribe to all restaurant orders
    const orderSubscription = this.stompClient.subscribe(
      `/topic/orders/restaurant/${restaurantId}`,
      (message: any) => {
        const order = JSON.parse(message.body) as Order;
        console.log('Received restaurant order update:', order);
        this.orderUpdates.next(order);
      }
    );
    this.subscriptions.push(orderSubscription);

    // Subscribe to new orders specifically
    const newOrderSubscription = this.stompClient.subscribe(
      `/topic/orders/restaurant/${restaurantId}/new`,
      (message: any) => {
        const order = JSON.parse(message.body) as Order;
        console.log('Received new order:', order);
        this.newOrders.next(order);
      }
    );
    this.subscriptions.push(newOrderSubscription);
  }

  /**
   * Disconnect from WebSocket server.
   */
  disconnect(): void {
    if (this.stompClient) {
      // Unsubscribe from all subscriptions
      this.subscriptions.forEach(sub => {
        try {
          sub.unsubscribe();
        } catch (e) {
          console.error('Error unsubscribing:', e);
        }
      });
      this.subscriptions = [];

      // Disconnect
      try {
        this.stompClient.disconnect(() => {
          console.log('WebSocket disconnected');
          this.connectionStatus.next(false);
        });
      } catch (e) {
        console.error('Error disconnecting:', e);
      }
      this.stompClient = null;
    }
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
