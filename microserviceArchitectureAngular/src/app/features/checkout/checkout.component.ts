import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { PaymentService } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';
import { Cart } from '../../core/models/cart.model';
import { CreateOrderRequest, OrderItemRequest } from '../../core/models/order.model';
import { PaymentMethod, CreatePaymentRequest } from '../../core/models/payment.model';
import { User, UserRole } from '../../core/models/user.model';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  cart: Cart | null = null;
  currentUser: User | null = null;
  checkoutForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  currentStep = 1;
  private subscriptions: Subscription[] = [];

  paymentMethods = [
    { value: PaymentMethod.CREDIT_CARD, label: 'Credit Card', icon: 'credit_card' },
    { value: PaymentMethod.DEBIT_CARD, label: 'Debit Card', icon: 'credit_card' },
    { value: PaymentMethod.UPI, label: 'UPI', icon: 'account_balance' },
    { value: PaymentMethod.CASH_ON_DELIVERY, label: 'Cash on Delivery', icon: 'payments' },
    { value: PaymentMethod.WALLET, label: 'Wallet', icon: 'account_balance_wallet' }
  ];

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private paymentService: PaymentService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
    
    this.subscriptions.push(
      this.cartService.cart$.subscribe(cart => {
        this.cart = cart;
        if (!cart || cart.items.length === 0) {
          this.router.navigate(['/cart']);
        }
      }),
      this.authService.currentUser$.subscribe(user => {
        this.currentUser = user;
        
        // Prevent restaurant owners from placing orders
        if (user && user.role === UserRole.RESTAURANT_OWNER) {
          this.errorMessage = 'Restaurant owners cannot place orders. Please login as a customer.';
          return;
        }
        
        if (user) {
          this.checkoutForm.patchValue({
            deliveryAddress: user.address || '',
            phone: user.phone || ''
          });
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  initForm(): void {
    this.checkoutForm = this.fb.group({
      deliveryAddress: ['', [Validators.required, Validators.minLength(10)]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      paymentMethod: [PaymentMethod.CASH_ON_DELIVERY, Validators.required],
      specialInstructions: ['']
    });
  }

  nextStep(): void {
    if (this.currentStep === 1) {
      if (this.checkoutForm.get('deliveryAddress')?.invalid || this.checkoutForm.get('phone')?.invalid) {
        this.checkoutForm.get('deliveryAddress')?.markAsTouched();
        this.checkoutForm.get('phone')?.markAsTouched();
        return;
      }
    }
    this.currentStep++;
  }

  prevStep(): void {
    this.currentStep--;
  }

  async placeOrder(): Promise<void> {
    if (!this.cart) {
      this.errorMessage = 'Your cart is empty.';
      return;
    }

    if (!this.currentUser) {
      this.errorMessage = 'Please login to place your order.';
      this.router.navigate(['/login']);
      return;
    }

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    // Prevent duplicate submissions
    if (this.isLoading) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const formValues = this.checkoutForm.value;

    // Generate idempotency key ONCE per checkout attempt
    const idempotencyKey = this.orderService.generateIdempotencyKey();

    // Create order items
    const items: OrderItemRequest[] = this.cart.items.map(item => ({
      menuItemId: item.menuItem.id,
      quantity: item.quantity
    }));

    const orderRequest: CreateOrderRequest & {
      phone?: string;
      specialInstructions?: string;
    } = {
      userId: this.currentUser.id,
      restaurantId: this.cart.restaurantId,
      items,
      deliveryAddress: formValues.deliveryAddress,
      idempotencyKey,
      phone: formValues.phone,
      specialInstructions: formValues.specialInstructions
    };

    try {
      // Create order
      this.orderService.createOrder(orderRequest).subscribe({
        next: (order) => {
          if (formValues.paymentMethod === PaymentMethod.CASH_ON_DELIVERY) {
            this.handleOrderSuccess(order.id);
            return;
          }

          // Process payment
          const paymentRequest: CreatePaymentRequest = {
            orderId: order.id,
            userId: this.currentUser!.id,
            amount: this.totalWithDelivery,
            paymentMethod: formValues.paymentMethod
          };

          this.paymentService.processPayment(paymentRequest).subscribe({
            next: () => {
              this.handleOrderSuccess(order.id);
            },
            error: (error) => {
              this.isLoading = false;
              this.errorMessage = error.message || 'Payment failed. Please try again.';
            }
          });
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.message || 'Failed to place order. Please try again.';
        }
      });
    } catch (error) {
      this.isLoading = false;
      this.errorMessage = 'An unexpected error occurred. Please try again.';
    }
  }

  get f() {
    return this.checkoutForm.controls;
  }

  get deliveryFee(): number {
    return 40;
  }

  get totalWithDelivery(): number {
    return (this.cart?.totalAmount || 0) + this.deliveryFee;
  }

  get selectedPaymentMethodLabel(): string {
    const selected = this.f['paymentMethod']?.value as PaymentMethod | undefined;
    if (!selected) {
      return 'Not selected';
    }
    return this.paymentMethods.find(method => method.value === selected)?.label || 'Not selected';
  }

  private handleOrderSuccess(orderId: number): void {
    this.cartService.clearCart();
    this.isLoading = false;
    this.router.navigate(['/orders', orderId], {
      state: { orderSuccess: true }
    });
  }
}
