import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { Restaurant } from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-restaurant-list',
  templateUrl: './restaurant-list.component.html',
  styleUrls: ['./restaurant-list.component.scss']
})
export class RestaurantListComponent implements OnInit, OnDestroy {
  restaurants: Restaurant[] = [];
  filteredRestaurants: Restaurant[] = [];
  isLoading = true;
  errorMessage = '';
  searchTerm = '';
  selectedCuisine = '';
  cuisines: string[] = [];
  private destroy$ = new Subject<void>();

  constructor(private restaurantService: RestaurantService) {}

  ngOnInit(): void {
    this.loadRestaurants();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadRestaurants(): void {
    this.isLoading = true;
    this.restaurantService.getAllRestaurants().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (restaurants) => {
        this.restaurants = restaurants;
        this.filteredRestaurants = restaurants;
        this.extractCuisines();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load restaurants';
        this.isLoading = false;
      }
    });
  }

  extractCuisines(): void {
    const cuisineSet = new Set<string>();
    this.restaurants.forEach(restaurant => {
      if (restaurant.cuisine) {
        cuisineSet.add(restaurant.cuisine);
      }
    });
    this.cuisines = Array.from(cuisineSet).sort();
  }

  filterRestaurants(): void {
    this.filteredRestaurants = this.restaurants.filter(restaurant => {
      const matchesSearch = !this.searchTerm || 
        restaurant.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (restaurant.description?.toLowerCase().includes(this.searchTerm.toLowerCase()));
      
      const matchesCuisine = !this.selectedCuisine || 
        restaurant.cuisine === this.selectedCuisine;

      return matchesSearch && matchesCuisine;
    });
  }

  onSearchChange(): void {
    this.filterRestaurants();
  }

  onCuisineChange(): void {
    this.filterRestaurants();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCuisine = '';
    this.filteredRestaurants = this.restaurants;
  }

  getDefaultImage(): string {
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop';
  }
}
