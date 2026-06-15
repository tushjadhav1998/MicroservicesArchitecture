import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Cart, CartItem } from '../models/cart.model';
import { MenuItem } from '../models/restaurant.model';
import { UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private cart: Cart | null = null;
  private cartSubject = new BehaviorSubject<Cart | null>(null);
  public cart$ = this.cartSubject.asObservable();
  
  // Maximum quantity per item to prevent unreasonable orders
  private readonly MAX_ITEM_QUANTITY = 99;

  constructor() {
    this.loadCartFromStorage();
  }

  /**
   * Check if current user can place orders (only CUSTOMER role allowed)
   */
  canPlaceOrders(): boolean {
    const userStr = localStorage.getItem('user');
    if (!userStr) return false;
    try {
      const user = JSON.parse(userStr);
      return user.role === UserRole.CUSTOMER || user.role === 'CUSTOMER';
    } catch {
      return false;
    }
  }

  private loadCartFromStorage(): void {
    const cartData = localStorage.getItem('cart');
    if (cartData) {
      try {
        this.cart = JSON.parse(cartData);
        this.cartSubject.next(this.cart);
      } catch {
        this.clearCart();
      }
    }
  }

  private saveCartToStorage(): void {
    if (this.cart) {
      localStorage.setItem('cart', JSON.stringify(this.cart));
    } else {
      localStorage.removeItem('cart');
    }
  }

  addToCart(menuItem: MenuItem, restaurantId: number, restaurantName: string): boolean | 'not-customer' {
    // Check if user is a customer
    if (!this.canPlaceOrders()) {
      return 'not-customer';
    }

    // If cart has items from a different restaurant, ask to clear
    if (this.cart && this.cart.restaurantId !== restaurantId) {
      return false; // Indicates that cart has items from different restaurant
    }

    // Create new cart if empty
    if (!this.cart) {
      this.cart = {
        restaurantId,
        restaurantName,
        items: [],
        totalAmount: 0
      };
    }

    // Check if item already exists
    const existingItem = this.cart.items.find(item => item.menuItem.id === menuItem.id);
    if (existingItem) {
      // Enforce maximum quantity limit
      if (existingItem.quantity < this.MAX_ITEM_QUANTITY) {
        existingItem.quantity++;
      }
    } else {
      this.cart.items.push({ menuItem, quantity: 1 });
    }

    this.updateTotal();
    this.cartSubject.next(this.cart);
    this.saveCartToStorage();
    return true;
  }

  removeFromCart(menuItemId: number): void {
    if (!this.cart) return;
    this.cart.items = this.cart.items.filter(item => item.menuItem.id !== menuItemId);
    
    if (this.cart.items.length === 0) {
      this.clearCart();
      return;
    }
    
    this.updateTotal();
    this.cartSubject.next(this.cart);
    this.saveCartToStorage();
  }

  updateQuantity(menuItemId: number, quantity: number): void {
    if (!this.cart) return;
    
    if (quantity <= 0) {
      this.removeFromCart(menuItemId);
      return;
    }

    // Enforce maximum quantity limit
    const clampedQuantity = Math.min(quantity, this.MAX_ITEM_QUANTITY);

    const item = this.cart.items.find(item => item.menuItem.id === menuItemId);
    if (item) {
      item.quantity = clampedQuantity;
    }
    
    this.updateTotal();
    this.cartSubject.next(this.cart);
    this.saveCartToStorage();
  }

  incrementQuantity(menuItemId: number): void {
    if (!this.cart) return;
    const item = this.cart.items.find(item => item.menuItem.id === menuItemId);
    if (item) {
      this.updateQuantity(menuItemId, item.quantity + 1);
    }
  }

  decrementQuantity(menuItemId: number): void {
    if (!this.cart) return;
    const item = this.cart.items.find(item => item.menuItem.id === menuItemId);
    if (item) {
      this.updateQuantity(menuItemId, item.quantity - 1);
    }
  }

  clearCart(): void {
    this.cart = null;
    this.cartSubject.next(null);
    localStorage.removeItem('cart');
  }

  clearAndAddToCart(menuItem: MenuItem, restaurantId: number, restaurantName: string): void {
    this.clearCart();
    this.addToCart(menuItem, restaurantId, restaurantName);
  }

  getCart(): Cart | null {
    return this.cart;
  }

  getCartItemCount(): number {
    if (!this.cart) return 0;
    return this.cart.items.reduce((count, item) => count + item.quantity, 0);
  }

  getItemQuantity(menuItemId: number): number {
    if (!this.cart) return 0;
    const item = this.cart.items.find(item => item.menuItem.id === menuItemId);
    return item ? item.quantity : 0;
  }

  isMaxQuantity(menuItemId: number): boolean {
    return this.getItemQuantity(menuItemId) >= this.MAX_ITEM_QUANTITY;
  }

  get maxItemQuantity(): number {
    return this.MAX_ITEM_QUANTITY;
  }

  private updateTotal(): void {
    if (!this.cart) return;
    this.cart.totalAmount = this.cart.items.reduce(
      (total, item) => total + (item.menuItem.price * item.quantity), 0
    );
  }
}
