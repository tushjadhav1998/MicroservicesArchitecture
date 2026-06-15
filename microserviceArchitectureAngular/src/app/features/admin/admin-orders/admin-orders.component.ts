import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, interval, Subscription } from 'rxjs';
import { takeUntil, switchMap, startWith } from 'rxjs/operators';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderStatus } from '../../../core/models/order.model';

@Component({
  selector: 'app-admin-orders',
  templateUrl: './admin-orders.component.html',
  styleUrls: ['./admin-orders.component.scss']
})
export class AdminOrdersComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  loading = false;
  error: string | null = null;
  
  selectedStatus = 'ALL';
  searchTerm = '';
  
  statusOptions = [
    { value: 'ALL', label: 'All Orders' },
    { value: OrderStatus.PENDING, label: 'Pending' },
    { value: OrderStatus.CONFIRMED, label: 'Confirmed' },
    { value: OrderStatus.PREPARING, label: 'Preparing' },
    { value: OrderStatus.OUT_FOR_DELIVERY, label: 'Out for Delivery' },
    { value: OrderStatus.DELIVERED, label: 'Delivered' },
    { value: OrderStatus.CANCELLED, label: 'Cancelled' }
  ];

  private destroy$ = new Subject<void>();
  private pollingSubscription?: Subscription;

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.pollingSubscription?.unsubscribe();
  }

  private startPolling(): void {
    this.pollingSubscription = interval(30000).pipe(
      startWith(0),
      takeUntil(this.destroy$),
      switchMap(() => {
        this.loading = this.orders.length === 0;
        return this.orderService.getAllOrders();
      })
    ).subscribe({
      next: (orders) => {
        this.orders = orders.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.applyFilters();
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Error fetching orders:', err);
        this.error = 'Failed to load orders. Please try again.';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.orders];
    
    // Filter by status
    if (this.selectedStatus !== 'ALL') {
      filtered = filtered.filter(order => order.status === this.selectedStatus);
    }
    
    // Filter by search term
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        order.id.toString().includes(term) ||
        order.restaurantName?.toLowerCase().includes(term) ||
        order.deliveryAddress?.toLowerCase().includes(term)
      );
    }
    
    this.filteredOrders = filtered;
  }

  onStatusFilterChange(): void {
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  acceptOrder(order: Order): void {
    this.updateStatus(order, OrderStatus.CONFIRMED);
  }

  rejectOrder(order: Order): void {
    this.updateStatus(order, OrderStatus.CANCELLED);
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

  private updateStatus(order: Order, newStatus: OrderStatus): void {
    this.orderService.updateOrderStatus(order.id, newStatus).subscribe({
      next: (updatedOrder) => {
        const index = this.orders.findIndex(o => o.id === order.id);
        if (index !== -1) {
          this.orders[index] = updatedOrder;
          this.applyFilters();
        }
      },
      error: (err) => {
        console.error('Error updating order status:', err);
        alert('Failed to update order status. Please try again.');
      }
    });
  }

  getStatusClass(status: OrderStatus): string {
    const statusClasses: Record<string, string> = {
      [OrderStatus.PENDING]: 'status-pending',
      [OrderStatus.CONFIRMED]: 'status-confirmed',
      [OrderStatus.PREPARING]: 'status-preparing',
      [OrderStatus.OUT_FOR_DELIVERY]: 'status-out-for-delivery',
      [OrderStatus.DELIVERED]: 'status-delivered',
      [OrderStatus.CANCELLED]: 'status-cancelled'
    };
    return statusClasses[status] || '';
  }

  getStatusLabel(status: OrderStatus): string {
    const labels: Record<string, string> = {
      [OrderStatus.PENDING]: 'Pending',
      [OrderStatus.CONFIRMED]: 'Confirmed',
      [OrderStatus.PREPARING]: 'Preparing',
      [OrderStatus.OUT_FOR_DELIVERY]: 'Out for Delivery',
      [OrderStatus.DELIVERED]: 'Delivered',
      [OrderStatus.CANCELLED]: 'Cancelled'
    };
    return labels[status] || status;
  }

  getNextActions(status: OrderStatus): { label: string; action: string; class: string }[] {
    switch (status) {
      case OrderStatus.PENDING:
        return [
          { label: 'Accept', action: 'accept', class: 'btn-accept' },
          { label: 'Reject', action: 'reject', class: 'btn-reject' }
        ];
      case OrderStatus.CONFIRMED:
        return [
          { label: 'Start Preparing', action: 'prepare', class: 'btn-primary' }
        ];
      case OrderStatus.PREPARING:
        return [
          { label: 'Out for Delivery', action: 'out', class: 'btn-primary' }
        ];
      case OrderStatus.OUT_FOR_DELIVERY:
        return [
          { label: 'Mark Delivered', action: 'deliver', class: 'btn-success' }
        ];
      default:
        return [];
    }
  }

  executeAction(order: Order, action: string): void {
    switch (action) {
      case 'accept':
        this.acceptOrder(order);
        break;
      case 'reject':
        this.rejectOrder(order);
        break;
      case 'prepare':
        this.startPreparing(order);
        break;
      case 'out':
        this.markOutForDelivery(order);
        break;
      case 'deliver':
        this.markDelivered(order);
        break;
    }
  }

  refreshOrders(): void {
    this.loading = true;
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders = orders.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error refreshing orders:', err);
        this.loading = false;
      }
    });
  }

  getOrderStats(): { pending: number; active: number; delivered: number; cancelled: number } {
    return {
      pending: this.orders.filter(o => o.status === OrderStatus.PENDING).length,
      active: this.orders.filter(o => 
        [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.OUT_FOR_DELIVERY].includes(o.status)
      ).length,
      delivered: this.orders.filter(o => o.status === OrderStatus.DELIVERED).length,
      cancelled: this.orders.filter(o => o.status === OrderStatus.CANCELLED).length
    };
  }
}
