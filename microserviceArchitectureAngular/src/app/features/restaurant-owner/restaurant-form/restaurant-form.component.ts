import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { OwnerRestaurantService } from '../../../core/services/owner-restaurant.service';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-restaurant-form',
  templateUrl: './restaurant-form.component.html',
  styleUrls: ['./restaurant-form.component.scss']
})
export class RestaurantFormComponent implements OnInit {
  restaurantForm: FormGroup;
  isLoading = false;
  isEditMode = false;
  errorMessage = '';
  restaurantId: number | null = null;
  ownerId: number = 0;

  cuisineTypes = [
    'Indian',
    'Chinese',
    'Italian',
    'Mexican',
    'Thai',
    'Japanese',
    'American',
    'Continental',
    'Mediterranean',
    'Fast Food',
    'Desserts',
    'Beverages',
    'Multi-Cuisine'
  ];

  constructor(
    private fb: FormBuilder,
    private ownerRestaurantService: OwnerRestaurantService,
    private restaurantService: RestaurantService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.restaurantForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: [''],
      address: ['', [Validators.required]],
      phone: ['', [Validators.pattern('^[0-9]{10}$')]],
      cuisine: ['', [Validators.required]],
      imageUrl: ['']
    });
  }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.ownerId = user.id;
    }

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.restaurantId = +id;
      this.loadRestaurant();
    }
  }

  loadRestaurant(): void {
    if (!this.restaurantId) return;

    this.isLoading = true;
    this.restaurantService.getRestaurantById(this.restaurantId).subscribe({
      next: (restaurant) => {
        this.restaurantForm.patchValue({
          name: restaurant.name,
          description: restaurant.description || '',
          address: restaurant.address,
          phone: restaurant.phone || '',
          cuisine: restaurant.cuisine || '',
          imageUrl: restaurant.imageUrl || ''
        });
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load restaurant';
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.restaurantForm.invalid) {
      this.restaurantForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const formData = this.restaurantForm.value;

    if (this.isEditMode && this.restaurantId) {
      this.ownerRestaurantService.updateRestaurant(this.restaurantId, this.ownerId, formData).subscribe({
        next: () => {
          this.router.navigate(['/restaurant-owner/dashboard']);
        },
        error: (error) => {
          this.errorMessage = error.message || 'Failed to update restaurant';
          this.isLoading = false;
        }
      });
    } else {
      this.ownerRestaurantService.createRestaurant(this.ownerId, formData).subscribe({
        next: () => {
          this.router.navigate(['/restaurant-owner/dashboard']);
        },
        error: (error) => {
          this.errorMessage = error.message || 'Failed to create restaurant';
          this.isLoading = false;
        }
      });
    }
  }

  get f() {
    return this.restaurantForm.controls;
  }

  cancel(): void {
    this.router.navigate(['/restaurant-owner/dashboard']);
  }
}
