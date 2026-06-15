import { MenuItem } from './restaurant.model';

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Cart {
  restaurantId: number;
  restaurantName: string;
  items: CartItem[];
  totalAmount: number;
}
