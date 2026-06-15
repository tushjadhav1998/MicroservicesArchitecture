import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { RestaurantService } from '../../core/services/restaurant.service';
import { Restaurant } from '../../core/models/restaurant.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {
  featuredRestaurants: Restaurant[] = [];
  isLoading = true;
  private destroy$ = new Subject<void>();

  constructor(private restaurantService: RestaurantService) {}

  ngOnInit(): void {
    this.loadFeaturedRestaurants();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadFeaturedRestaurants(): void {
    this.restaurantService.getAllRestaurants().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (restaurants) => {
        // Get top rated restaurants that are open
        this.featuredRestaurants = restaurants
          .filter(r => r.isOpen)
          .sort((a, b) => (b.rating || 0) - (a.rating || 0))
          .slice(0, 6);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  getDefaultImage(): string {
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop';
  }
}
