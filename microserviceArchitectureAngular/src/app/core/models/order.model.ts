export interface Order {
  id: number;
  userId: number;
  restaurantId: number;
  restaurantName: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  deliveryAddress: string;
  cancellationReason?: string;
  createdAt: string;
}

export interface OrderItem {
  menuItemId: number;
  menuItemName: string;
  quantity: number;
  price: number;
}

export interface CreateOrderRequest {
  userId: number;
  restaurantId: number;
  items: OrderItemRequest[];
  deliveryAddress: string;
  idempotencyKey: string;
}

export interface OrderItemRequest {
  menuItemId: number;
  quantity: number;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}
