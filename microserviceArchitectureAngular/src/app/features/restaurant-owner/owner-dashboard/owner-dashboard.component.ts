import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OwnerRestaurantService } from '../../../core/services/owner-restaurant.service';
import { AuthService } from '../../../core/services/auth.service';
import { Restaurant } from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-owner-dashboard',
  templateUrl: './owner-dashboard.component.html',
  styleUrls: ['./owner-dashboard.component.scss']
})
export class OwnerDashboardComponent implements OnInit {
  restaurants: Restaurant[] = [];
  isLoading = false;
  errorMessage = '';
  ownerId: number = 0;
  showDeleteModal = false;
  restaurantToDelete: Restaurant | null = null;

  constructor(
    private ownerRestaurantService: OwnerRestaurantService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.ownerId = user.id;
      this.loadRestaurants();
    } else {
      // No user - still show empty state with add button
      this.isLoading = false;
    }
  }

  loadRestaurants(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.ownerRestaurantService.getMyRestaurants(this.ownerId).subscribe({
      next: (restaurants) => {
        this.restaurants = Array.isArray(restaurants) ? restaurants : [];
        this.isLoading = false;
      },
      error: (error) => {
        // On error, show empty state instead of error (allows adding first restaurant)
        console.error('Failed to load restaurants:', error);
        this.restaurants = [];
        this.isLoading = false;
      }
    });
  }

  toggleStatus(restaurant: Restaurant): void {
    this.ownerRestaurantService.toggleRestaurantStatus(restaurant.id, this.ownerId).subscribe({
      next: (updatedRestaurant) => {
        const index = this.restaurants.findIndex(r => r.id === restaurant.id);
        if (index !== -1) {
          this.restaurants[index] = updatedRestaurant;
        }
      },
      error: (error) => {
        alert(error.message || 'Failed to toggle status');
      }
    });
  }

  confirmDelete(restaurant: Restaurant): void {
    this.restaurantToDelete = restaurant;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.restaurantToDelete = null;
  }

  deleteRestaurant(): void {
    if (!this.restaurantToDelete) return;

    this.ownerRestaurantService.deleteRestaurant(this.restaurantToDelete.id, this.ownerId).subscribe({
      next: () => {
        this.restaurants = this.restaurants.filter(r => r.id !== this.restaurantToDelete?.id);
        this.cancelDelete();
      },
      error: (error) => {
        alert(error.message || 'Failed to delete restaurant');
        this.cancelDelete();
      }
    });
  }

  manageMenu(restaurantId: number): void {
    this.router.navigate(['/restaurant-owner/restaurants', restaurantId, 'menu']);
  }

  editRestaurant(restaurantId: number): void {
    this.router.navigate(['/restaurant-owner/restaurants', restaurantId, 'edit']);
  }

  getDefaultImage(): string {
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=250&fit=crop';
  }
}
