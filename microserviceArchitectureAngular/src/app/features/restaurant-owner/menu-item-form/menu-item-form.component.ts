import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { OwnerRestaurantService } from '../../../core/services/owner-restaurant.service';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-menu-item-form',
  templateUrl: './menu-item-form.component.html',
  styleUrls: ['./menu-item-form.component.scss']
})
export class MenuItemFormComponent implements OnInit {
  menuItemForm: FormGroup;
  isLoading = false;
  isEditMode = false;
  errorMessage = '';
  restaurantId: number = 0;
  menuItemId: number | null = null;
  ownerId: number = 0;
  restaurantName = '';

  categories = [
    'Starters',
    'Main Course',
    'Desserts',
    'Beverages',
    'Soups',
    'Salads',
    'Snacks',
    'Breads',
    'Rice & Biryani',
    'Combos'
  ];

  constructor(
    private fb: FormBuilder,
    private ownerRestaurantService: OwnerRestaurantService,
    private restaurantService: RestaurantService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.menuItemForm = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
      price: ['', [Validators.required, Validators.min(0.01)]],
      category: ['', [Validators.required]],
      imageUrl: [''],
      isAvailable: [true]
    });
  }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.ownerId = user.id;
    }

    this.restaurantId = +this.route.snapshot.paramMap.get('id')!;
    const menuId = this.route.snapshot.paramMap.get('menuId');

    this.loadRestaurantName();

    if (menuId) {
      this.isEditMode = true;
      this.menuItemId = +menuId;
      this.loadMenuItem();
    }
  }

  loadRestaurantName(): void {
    this.restaurantService.getRestaurantById(this.restaurantId).subscribe({
      next: (restaurant) => {
        this.restaurantName = restaurant.name;
      }
    });
  }

  loadMenuItem(): void {
    if (!this.menuItemId) return;

    this.isLoading = true;
    this.restaurantService.getMenuItemById(this.menuItemId).subscribe({
      next: (item) => {
        this.menuItemForm.patchValue({
          name: item.name,
          description: item.description || '',
          price: item.price,
          category: item.category || '',
          imageUrl: item.imageUrl || '',
          isAvailable: item.isAvailable
        });
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load menu item';
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.menuItemForm.invalid) {
      this.menuItemForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const formData = this.menuItemForm.value;

    if (this.isEditMode && this.menuItemId) {
      this.ownerRestaurantService.updateMenuItem(this.menuItemId, this.ownerId, formData).subscribe({
        next: () => {
          this.goBack();
        },
        error: (error) => {
          this.errorMessage = error.message || 'Failed to update menu item';
          this.isLoading = false;
        }
      });
    } else {
      this.ownerRestaurantService.addMenuItem(this.restaurantId, this.ownerId, formData).subscribe({
        next: () => {
          this.goBack();
        },
        error: (error) => {
          this.errorMessage = error.message || 'Failed to add menu item';
          this.isLoading = false;
        }
      });
    }
  }

  get f() {
    return this.menuItemForm.controls;
  }

  goBack(): void {
    this.router.navigate(['/restaurant-owner/restaurants', this.restaurantId, 'menu']);
  }
}
