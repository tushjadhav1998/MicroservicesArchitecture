import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  profileForm!: FormGroup;
  isEditing = false;
  isSaving = false;
  successMessage = '';
  errorMessage = '';
  private subscription: Subscription | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.subscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.populateForm(user);
      }
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  initForm(): void {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: [{ value: '', disabled: true }],
      phone: ['', [Validators.pattern('^[0-9]{10}$')]],
      address: ['']
    });
  }

  populateForm(user: User): void {
    this.profileForm.patchValue({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      address: user.address || ''
    });
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    this.successMessage = '';
    this.errorMessage = '';
    
    if (!this.isEditing && this.currentUser) {
      this.populateForm(this.currentUser);
    }
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    if (!this.currentUser) {
      this.errorMessage = 'User not found';
      return;
    }

    this.isSaving = true;
    this.successMessage = '';
    this.errorMessage = '';

    const updateData = {
      name: this.profileForm.get('name')?.value,
      phone: this.profileForm.get('phone')?.value || '',
      address: this.profileForm.get('address')?.value || ''
    };

    this.authService.updateProfile(this.currentUser.id, updateData).subscribe({
      next: () => {
        this.isSaving = false;
        this.isEditing = false;
        this.successMessage = 'Profile updated successfully!';
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage = error.message || 'Failed to update profile. Please try again.';
      }
    });
  }

  get f() {
    return this.profileForm.controls;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }
}
