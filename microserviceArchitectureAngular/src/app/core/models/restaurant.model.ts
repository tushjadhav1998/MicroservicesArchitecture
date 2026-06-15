export interface Restaurant {
  id: number;
  name: string;
  description?: string;
  address: string;
  phone?: string;
  cuisine?: string;
  rating: number;
  isOpen: boolean;
  imageUrl?: string;
  menuItems?: MenuItem[];
}

export interface MenuItem {
  id: number;
  name: string;
  description?: string;
  price: number;
  category?: string;
  isAvailable: boolean;
  imageUrl?: string;
  restaurantId: number;
}

export interface CreateRestaurantRequest {
  name: string;
  description?: string;
  address: string;
  phone?: string;
  cuisine?: string;
  imageUrl?: string;
}

export interface CreateMenuItemRequest {
  name: string;
  description?: string;
  price: number;
  category?: string;
  isAvailable?: boolean;
  imageUrl?: string;
}
