import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { OrderService } from '../../../core/services/order.service';
import { PaymentService } from '../../../core/services/payment.service';
import { Order, OrderStatus } from '../../../core/models/order.model';
import { Payment } from '../../../core/models/payment.model';

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss']
})
export class OrderDetailComponent implements OnInit, OnDestroy {
  order: Order | null = null;
  payment: Payment | null = null;
  isLoading = true;
  errorMessage = '';
  orderSuccess = false;
  private destroy$ = new Subject<void>();

  orderStatuses = [
    { status: OrderStatus.PENDING, label: 'Order Placed', icon: 'receipt' },
    { status: OrderStatus.CONFIRMED, label: 'Confirmed', icon: 'check_circle' },
    { status: OrderStatus.PREPARING, label: 'Preparing', icon: 'restaurant' },
    { status: OrderStatus.OUT_FOR_DELIVERY, label: 'Out for Delivery', icon: 'delivery_dining' },
    { status: OrderStatus.DELIVERED, label: 'Delivered', icon: 'done_all' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private paymentService: PaymentService
  ) {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state?.['orderSuccess']) {
      this.orderSuccess = true;
    }
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadOrder(+id);
    } else {
      this.router.navigate(['/orders']);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOrder(id: number): void {
    this.isLoading = true;
    this.orderService.getOrderById(id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (order) => {
        this.order = order;
        this.loadPayment(order.id);
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load order';
        this.isLoading = false;
      }
    });
  }

  loadPayment(orderId: number): void {
    this.paymentService.getPaymentByOrderId(orderId).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (payment) => {
        this.payment = payment;
      },
      error: () => {
        // Payment info might not be available
      }
    });
  }

  getStatusIndex(status: OrderStatus): number {
    if (status === OrderStatus.CANCELLED) return -1;
    return this.orderStatuses.findIndex(s => s.status === status);
  }

  isStatusCompleted(index: number): boolean {
    if (!this.order) return false;
    const currentIndex = this.getStatusIndex(this.order.status);
    return index <= currentIndex;
  }

  isStatusActive(index: number): boolean {
    if (!this.order) return false;
    return this.getStatusIndex(this.order.status) === index;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  get isCancelled(): boolean {
    return this.order?.status === OrderStatus.CANCELLED;
  }

  get canCancel(): boolean {
    return this.order?.status === OrderStatus.PENDING || this.order?.status === OrderStatus.CONFIRMED;
  }

  cancelOrder(): void {
    if (!this.order || !this.canCancel) return;
    
    if (confirm('Are you sure you want to cancel this order?')) {
      this.orderService.cancelOrder(this.order.id).subscribe({
        next: (order) => {
          this.order = order;
        },
        error: (error) => {
          alert(error.message || 'Failed to cancel order');
        }
      });
    }
  }
}
