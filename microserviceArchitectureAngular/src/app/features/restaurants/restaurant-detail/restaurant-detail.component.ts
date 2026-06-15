import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, forkJoin, of } from 'rxjs';
import { takeUntil, catchError } from 'rxjs/operators';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { CartService } from '../../../core/services/cart.service';
import { Restaurant, MenuItem } from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-restaurant-detail',
  templateUrl: './restaurant-detail.component.html',
  styleUrls: ['./restaurant-detail.component.scss']
})
export class RestaurantDetailComponent implements OnInit, OnDestroy {
  restaurant: Restaurant | null = null;
  menuItems: MenuItem[] = [];
  groupedMenuItems: Map<string, MenuItem[]> = new Map();
  categories: string[] = [];
  isLoading = true;
  errorMessage = '';
  showCartWarning = false;
  pendingMenuItem: MenuItem | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private restaurantService: RestaurantService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadRestaurant(+id);
    } else {
      this.router.navigate(['/restaurants']);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadRestaurant(id: number): void {
    this.isLoading = true;
    
    // Use forkJoin for parallel requests
    forkJoin({
      restaurant: this.restaurantService.getRestaurantById(id),
      menuItems: this.restaurantService.getMenuItems(id).pipe(
        catchError(() => of([]))
      )
    }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: ({ restaurant, menuItems }) => {
        this.restaurant = restaurant;
        const embeddedMenuItems = this.getEmbeddedMenuItems(restaurant);
        
        if (embeddedMenuItems.length > 0) {
          this.setMenuItems(embeddedMenuItems);
        } else {
          this.setMenuItems(this.normalizeMenuItems(menuItems));
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load restaurant';
        this.isLoading = false;
      }
    });
  }

  private getEmbeddedMenuItems(restaurant: Restaurant): MenuItem[] {
    const restaurantWithAltShape = restaurant as Restaurant & { menu?: MenuItem[] };
    return restaurant.menuItems || restaurantWithAltShape.menu || [];
  }

  private setMenuItems(items: MenuItem[]): void {
    this.menuItems = items;
    this.groupMenuItemsByCategory();
  }

  private normalizeMenuItems(menuItemsResponse: unknown): MenuItem[] {
    if (Array.isArray(menuItemsResponse)) {
      return menuItemsResponse as MenuItem[];
    }

    if (!menuItemsResponse || typeof menuItemsResponse !== 'object') {
      return [];
    }

    const payload = menuItemsResponse as {
      menuItems?: MenuItem[];
      items?: MenuItem[];
      content?: MenuItem[];
    };

    return payload.menuItems || payload.items || payload.content || [];
  }

  groupMenuItemsByCategory(): void {
    this.groupedMenuItems.clear();
    
    this.menuItems.forEach(item => {
      const category = item.category || 'Other';
      if (!this.groupedMenuItems.has(category)) {
        this.groupedMenuItems.set(category, []);
      }
      this.groupedMenuItems.get(category)!.push(item);
    });

    this.categories = Array.from(this.groupedMenuItems.keys()).sort();
  }

  getItemQuantity(menuItemId: number): number {
    return this.cartService.getItemQuantity(menuItemId);
  }

  onAddToCart(menuItem: MenuItem): void {
    if (!this.restaurant) return;

    const result = this.cartService.addToCart(
      menuItem,
      this.restaurant.id,
      this.restaurant.name
    );

    if (result === 'not-customer') {
      alert('Only customers can place orders. Restaurant owners and other roles cannot add items to cart. Please login with a customer account.');
      return;
    }

    if (result === false) {
      this.pendingMenuItem = menuItem;
      this.showCartWarning = true;
    }
  }

  onUpdateQuantity(event: { menuItem: MenuItem; quantity: number }): void {
    this.cartService.updateQuantity(event.menuItem.id, event.quantity);
  }

  confirmClearCart(): void {
    if (this.pendingMenuItem && this.restaurant) {
      this.cartService.clearAndAddToCart(
        this.pendingMenuItem,
        this.restaurant.id,
        this.restaurant.name
      );
      this.closeCartWarning();
    }
  }

  closeCartWarning(): void {
    this.showCartWarning = false;
    this.pendingMenuItem = null;
  }

  getDefaultImage(): string {
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=400&fit=crop';
  }
}
