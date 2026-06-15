import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OwnerRestaurantService } from '../../../core/services/owner-restaurant.service';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { AuthService } from '../../../core/services/auth.service';
import { Restaurant, MenuItem } from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-menu-management',
  templateUrl: './menu-management.component.html',
  styleUrls: ['./menu-management.component.scss']
})
export class MenuManagementComponent implements OnInit {
  restaurant: Restaurant | null = null;
  menuItems: MenuItem[] = [];
  filteredItems: MenuItem[] = [];
  isLoading = true;
  errorMessage = '';
  restaurantId: number = 0;
  ownerId: number = 0;
  searchQuery = '';
  selectedCategory = '';
  categories: string[] = [];
  showDeleteModal = false;
  itemToDelete: MenuItem | null = null;

  constructor(
    private ownerRestaurantService: OwnerRestaurantService,
    private restaurantService: RestaurantService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.ownerId = user.id;
    }

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.restaurantId = +id;
      this.loadRestaurant();
      this.loadMenuItems();
    }
  }

  loadRestaurant(): void {
    this.restaurantService.getRestaurantById(this.restaurantId).subscribe({
      next: (restaurant) => {
        this.restaurant = restaurant;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load restaurant';
      }
    });
  }

  loadMenuItems(): void {
    this.isLoading = true;
    this.ownerRestaurantService.getMenuItems(this.restaurantId).subscribe({
      next: (items) => {
        this.menuItems = items;
        this.filteredItems = items;
        this.extractCategories();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load menu items';
        this.isLoading = false;
      }
    });
  }

  extractCategories(): void {
    const categorySet = new Set<string>();
    this.menuItems.forEach(item => {
      if (item.category) {
        categorySet.add(item.category);
      }
    });
    this.categories = Array.from(categorySet).sort();
  }

  filterItems(): void {
    this.filteredItems = this.menuItems.filter(item => {
      const matchesSearch = !this.searchQuery || 
        item.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(this.searchQuery.toLowerCase()));
      
      const matchesCategory = !this.selectedCategory || item.category === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }

  onSearchChange(): void {
    this.filterItems();
  }

  onCategoryChange(): void {
    this.filterItems();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.filteredItems = this.menuItems;
  }

  addMenuItem(): void {
    this.router.navigate(['/restaurant-owner/restaurants', this.restaurantId, 'menu', 'add']);
  }

  editMenuItem(item: MenuItem): void {
    this.router.navigate(['/restaurant-owner/restaurants', this.restaurantId, 'menu', item.id, 'edit']);
  }

  confirmDelete(item: MenuItem): void {
    this.itemToDelete = item;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.itemToDelete = null;
  }

  deleteMenuItem(): void {
    if (!this.itemToDelete) return;

    this.ownerRestaurantService.deleteMenuItem(this.itemToDelete.id, this.ownerId).subscribe({
      next: () => {
        this.menuItems = this.menuItems.filter(i => i.id !== this.itemToDelete?.id);
        this.filterItems();
        this.extractCategories();
        this.cancelDelete();
      },
      error: (error) => {
        alert(error.message || 'Failed to delete menu item');
        this.cancelDelete();
      }
    });
  }

  toggleAvailability(item: MenuItem): void {
    const updatedItem = { ...item, isAvailable: !item.isAvailable };
    this.ownerRestaurantService.updateMenuItem(item.id, this.ownerId, {
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      imageUrl: item.imageUrl,
      isAvailable: !item.isAvailable
    }).subscribe({
      next: (result) => {
        const index = this.menuItems.findIndex(i => i.id === item.id);
        if (index !== -1) {
          this.menuItems[index] = result;
          this.filterItems();
        }
      },
      error: (error) => {
        alert(error.message || 'Failed to update availability');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/restaurant-owner/dashboard']);
  }

  getDefaultImage(): string {
    return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=150&fit=crop';
  }
}
