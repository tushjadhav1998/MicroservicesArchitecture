import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MenuItem } from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-menu-item-card',
  templateUrl: './menu-item-card.component.html',
  styleUrls: ['./menu-item-card.component.scss']
})
export class MenuItemCardComponent {
  @Input() menuItem!: MenuItem;
  @Input() quantity = 0;
  @Output() addToCart = new EventEmitter<MenuItem>();
  @Output() updateQuantity = new EventEmitter<{menuItem: MenuItem, quantity: number}>();

  get defaultImage(): string {
    return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop';
  }

  onAddToCart(): void {
    this.addToCart.emit(this.menuItem);
  }

  onIncrement(): void {
    this.updateQuantity.emit({ menuItem: this.menuItem, quantity: this.quantity + 1 });
  }

  onDecrement(): void {
    if (this.quantity > 0) {
      this.updateQuantity.emit({ menuItem: this.menuItem, quantity: this.quantity - 1 });
    }
  }
}
