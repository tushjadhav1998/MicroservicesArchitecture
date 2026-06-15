import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { OrderService } from '../../../core/services/order.service';
import { OwnerRestaurantService } from '../../../core/services/owner-restaurant.service';
import { AuthService } from '../../../core/services/auth.service';
import { Order, OrderStatus } from '../../../core/models/order.model';
import { Restaurant } from '../../../core/models/restaurant.model';
import { Subject, interval } from 'rxjs';
import { takeUntil, switchMap, startWith } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-owner-orders',
  templateUrl: './owner-orders.component.html',
  styleUrls: ['./owner-orders.component.scss']
})
export class OwnerOrdersComponent implements OnInit, OnDestroy {
  restaurants: Restaurant[] = [];
  selectedRestaurantId: number | null = null;
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  selectedStatus: string = 'ALL';
  processingOrderId: number | null = null; // Track which order is being processed
  
  OrderStatus = OrderStatus;
  
  private destroy$ = new Subject<void>();
  private refreshInterval = 30000; // 30 seconds auto-refresh

  statusOptions = [
    { value: 'ALL', label: 'All Orders' },
    { value: OrderStatus.PENDING, label: 'Pending' },
    { value: OrderStatus.CONFIRMED, label: 'Confirmed' },
    { value: OrderStatus.PREPARING, label: 'Preparing' },
    { value: OrderStatus.OUT_FOR_DELIVERY, label: 'Out for Delivery' },
    { value: OrderStatus.DELIVERED, label: 'Delivered' },
    { value: OrderStatus.CANCELLED, label: 'Cancelled' }
  ];

  constructor(
    private http: HttpClient,
    private orderService: OrderService,
    private ownerRestaurantService: OwnerRestaurantService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadRestaurants();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadRestaurants(): void {
    const user = this.authService.getCurrentUser();
    console.log('Owner Orders - Current user:', user);
    if (!user) {
      this.errorMessage = 'No user logged in. Please login again.';
      console.error('No user found in auth service');
      return;
    }

    console.log('Fetching restaurants for owner ID:', user.id);
    this.ownerRestaurantService.getMyRestaurants(user.id).subscribe({
      next: (restaurants) => {
        console.log('Restaurants fetched for owner', user.id, ':', restaurants);
        this.restaurants = restaurants;
        if (restaurants.length > 0) {
          this.selectRestaurant(restaurants[0].id);
        } else {
          // No restaurants linked to this owner - try to load all restaurants as fallback
          console.warn('No restaurants found for owner. Loading all restaurants as fallback...');
          this.loadAllRestaurantsFallback();
        }
      },
      error: (error) => {
        this.errorMessage = 'Failed to load restaurants';
        console.error('Error loading restaurants:', error);
        // Try fallback
        this.loadAllRestaurantsFallback();
      }
    });
  }

  // Fallback: Load all restaurants if owner has none linked
  private loadAllRestaurantsFallback(): void {
    this.http.get<Restaurant[]>(`${environment.apiUrl}/restaurants`).subscribe({
      next: (allRestaurants: Restaurant[]) => {
        console.log('All restaurants in system:', allRestaurants);
        if (allRestaurants.length > 0) {
          this.restaurants = allRestaurants;
          this.errorMessage = 'Note: Your account is not linked to any restaurants. Showing all restaurants for testing. Please create a restaurant from Dashboard.';
          this.selectRestaurant(allRestaurants[0].id);
        } else {
          this.errorMessage = 'No restaurants exist in the system. Please create a restaurant first from Dashboard.';
        }
      },
      error: (err: Error) => {
        console.error('Failed to load all restaurants:', err);
        this.errorMessage = 'Failed to load restaurants. Please try again.';
      }
    });
  }

  selectRestaurant(restaurantId: number): void {
    console.log('Selected restaurant ID:', restaurantId);
    this.selectedRestaurantId = restaurantId;
    this.startOrderPolling();
  }

  private startOrderPolling(): void {
    if (!this.selectedRestaurantId) {
      console.error('No restaurant selected for order polling');
      return;
    }

    console.log('Starting order polling for restaurant:', this.selectedRestaurantId);
    
    // Cancel any existing polling
    this.destroy$.next();

    // Start polling for orders
    interval(this.refreshInterval).pipe(
      startWith(0),
      takeUntil(this.destroy$),
      switchMap(() => {
        console.log('Fetching orders for restaurant:', this.selectedRestaurantId);
        this.isLoading = this.orders.length === 0;
        return this.orderService.getRestaurantOrders(this.selectedRestaurantId!);
      })
    ).subscribe({
      next: (orders) => {
        console.log('Orders received for restaurant', this.selectedRestaurantId, ':', orders);
        this.orders = orders.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.filterOrders();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load orders';
        this.isLoading = false;
        console.error('Error fetching orders:', error);
      }
    });
  }

  filterOrders(): void {
    if (this.selectedStatus === 'ALL') {
      this.filteredOrders = this.orders;
    } else {
      this.filteredOrders = this.orders.filter(o => o.status === this.selectedStatus);
    }
  }

  onStatusFilterChange(): void {
    this.filterOrders();
  }

  acceptOrder(order: Order): void {
    this.updateStatus(order, OrderStatus.CONFIRMED);
  }

  startPreparing(order: Order): void {
    this.updateStatus(order, OrderStatus.PREPARING);
  }

  markOutForDelivery(order: Order): void {
    this.updateStatus(order, OrderStatus.OUT_FOR_DELIVERY);
  }

  markDelivered(order: Order): void {
    this.updateStatus(order, OrderStatus.DELIVERED);
  }

  rejectOrder(order: Order): void {
    if (confirm('Are you sure you want to reject this order?')) {
      this.updateStatus(order, OrderStatus.CANCELLED);
    }
  }

  private updateStatus(order: Order, status: OrderStatus): void {
    this.processingOrderId = order.id;
    this.errorMessage = '';
    this.successMessage = '';
    
    console.log(`Updating order ${order.id} to status ${status}`);
    
    this.orderService.updateOrderStatus(order.id, status).subscribe({
      next: (updatedOrder) => {
        console.log('Order updated successfully:', updatedOrder);
        const index = this.orders.findIndex(o => o.id === order.id);
        if (index !== -1) {
          this.orders[index] = updatedOrder;
          this.filterOrders();
        }
        this.processingOrderId = null;
        this.successMessage = `Order #${order.id} updated to ${status}`;
        
        // Clear success message after 3 seconds
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        console.error('Failed to update order:', error);
        this.processingOrderId = null;
        this.errorMessage = error.error?.message || error.message || 'Failed to update order status';
      }
    });
  }

  getStatusClass(status: OrderStatus): string {
    const classes: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'status-pending',
      [OrderStatus.CONFIRMED]: 'status-confirmed',
      [OrderStatus.PREPARING]: 'status-preparing',
      [OrderStatus.OUT_FOR_DELIVERY]: 'status-out-for-delivery',
      [OrderStatus.DELIVERED]: 'status-delivered',
      [OrderStatus.CANCELLED]: 'status-cancelled'
    };
    return classes[status] || '';
  }

  getStatusLabel(status: OrderStatus | string): string {
    if (status === 'ALL') return 'all';
    const labels: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'Pending',
      [OrderStatus.CONFIRMED]: 'Confirmed',
      [OrderStatus.PREPARING]: 'Preparing',
      [OrderStatus.OUT_FOR_DELIVERY]: 'Out for Delivery',
      [OrderStatus.DELIVERED]: 'Delivered',
      [OrderStatus.CANCELLED]: 'Cancelled'
    };
    return labels[status as OrderStatus] || status;
  }

  getNextAction(status: OrderStatus): { label: string; action: (order: Order) => void } | null {
    switch (status) {
      case OrderStatus.PENDING:
        return { label: 'Accept Order', action: (o) => this.acceptOrder(o) };
      case OrderStatus.CONFIRMED:
        return { label: 'Start Preparing', action: (o) => this.startPreparing(o) };
      case OrderStatus.PREPARING:
        return { label: 'Out for Delivery', action: (o) => this.markOutForDelivery(o) };
      case OrderStatus.OUT_FOR_DELIVERY:
        return { label: 'Mark Delivered', action: (o) => this.markDelivered(o) };
      default:
        return null;
    }
  }

  getPendingCount(): number {
    return this.orders.filter(o => o.status === OrderStatus.PENDING).length;
  }

  refreshOrders(): void {
    if (this.selectedRestaurantId) {
      this.isLoading = true;
      this.orderService.getRestaurantOrders(this.selectedRestaurantId).subscribe({
        next: (orders) => {
          this.orders = orders.sort((a, b) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          this.filterOrders();
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      });
    }
  }
}
