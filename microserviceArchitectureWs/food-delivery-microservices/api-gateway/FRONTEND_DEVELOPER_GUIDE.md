# 🍕 Food Delivery App - Frontend Developer Guide (Angular)

## 📋 Table of Contents
1. [Project Overview](#1-project-overview)
2. [Architecture Overview](#2-architecture-overview)
3. [API Gateway & Base URL](#3-api-gateway--base-url)
4. [Authentication Flow](#4-authentication-flow)
5. [Complete API Reference](#5-complete-api-reference)
6. [TypeScript Interfaces](#6-typescript-interfaces)
7. [Angular Services Structure](#7-angular-services-structure)
8. [Application Flow & Pages](#8-application-flow--pages)
9. [Error Handling](#9-error-handling)
10. [Sample API Calls](#10-sample-api-calls)

---

## 1. Project Overview

### 🎯 What We Built (Backend)
A **Food Delivery Platform** with microservices architecture consisting of:

| Service | Port | Purpose |
|---------|------|---------|
| **API Gateway** | 8080 | Single entry point for all APIs |
| **User Service** | 8081 | Authentication & User Management |
| **Restaurant Service** | 8082 | Restaurants & Menu Management |
| **Order Service** | 8083 | Order Processing |
| **Payment Service** | 8084 | Payment Processing |
| **Notification Service** | 8085 | Email/SMS Notifications (via Kafka) |
| **Eureka Server** | 8761 | Service Discovery |

### 🔧 Tech Stack (Backend)
- Java 17 + Spring Boot 3.2.0
- Spring Cloud Gateway
- MySQL Database
- Apache Kafka (for notifications)
- JWT Authentication
- Eureka Service Discovery

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     ANGULAR FRONTEND                             │
│                    (Your Application)                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ All API Calls
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   API GATEWAY (Port 8080)                        │
│                   http://localhost:8080                          │
│                                                                  │
│   Routes:                                                        │
│   /api/auth/**     → User Service (Auth)                        │
│   /api/users/**    → User Service (Users)                       │
│   /api/restaurants/** → Restaurant Service                      │
│   /api/orders/**   → Order Service                              │
│   /api/payments/** → Payment Service                            │
└─────────────────────────────────────────────────────────────────┘
                              │
            ┌─────────────────┼─────────────────┐
            │                 │                 │
            ▼                 ▼                 ▼
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │User Service  │  │Restaurant    │  │Order Service │
    │(8081)        │  │Service(8082) │  │(8083)        │
    └──────────────┘  └──────────────┘  └──────────────┘
```

---

## 3. API Gateway & Base URL

### 🌐 Base URL
```
http://localhost:8080
```

### 📡 All requests go through API Gateway
- **DO NOT** call individual services directly
- Always use port **8080**
- API Gateway handles routing, load balancing, and JWT validation

### 🔐 CORS Configuration
You may need to handle CORS in your Angular app or configure proxy.

**Angular Proxy Configuration** (`proxy.conf.json`):
```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```

---

## 4. Authentication Flow

### 🔑 JWT Token Based Authentication

#### Registration Flow
```
1. User fills registration form
2. POST /api/auth/register
3. Backend returns JWT token + user data
4. Store token in localStorage/sessionStorage
5. Include token in all subsequent requests
```

#### Login Flow
```
1. User enters email & password
2. POST /api/auth/login
3. Backend validates credentials
4. Returns JWT token + user data
5. Store token and redirect to dashboard
```

#### Token Usage
```typescript
// Add to all authenticated requests
headers: {
  'Authorization': 'Bearer <your-jwt-token>',
  'Content-Type': 'application/json'
}
```

### User Roles
```typescript
enum UserRole {
  CUSTOMER = 'CUSTOMER',
  RESTAURANT_OWNER = 'RESTAURANT_OWNER', 
  DELIVERY_PARTNER = 'DELIVERY_PARTNER',
  ADMIN = 'ADMIN'
}
```

---

## 5. Complete API Reference

### 🔐 AUTH APIs (User Service)

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

Request Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "address": "123 Main St, City"
}

Response (201 Created):
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "address": "123 Main St, City",
    "role": "CUSTOMER",
    "createdAt": "2026-05-29T10:30:00"
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

Request Body:
{
  "email": "john@example.com",
  "password": "password123"
}

Response (200 OK):
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "address": "123 Main St, City",
    "role": "CUSTOMER",
    "createdAt": "2026-05-29T10:30:00"
  }
}
```

---

### 👤 USER APIs

#### Get User by ID
```http
GET /api/users/{id}
Authorization: Bearer <token>

Response (200 OK):
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "address": "123 Main St, City",
  "role": "CUSTOMER",
  "createdAt": "2026-05-29T10:30:00"
}
```

#### Get All Users
```http
GET /api/users
Authorization: Bearer <token>

Response (200 OK):
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    ...
  }
]
```

---

### 🍽️ RESTAURANT APIs

#### Get All Restaurants
```http
GET /api/restaurants

Response (200 OK):
[
  {
    "id": 1,
    "name": "Pizza Palace",
    "description": "Best Italian pizzas in town",
    "address": "456 Food Street",
    "phone": "9876543210",
    "cuisine": "Italian",
    "rating": 4.5,
    "isOpen": true,
    "imageUrl": "https://example.com/pizza.jpg",
    "menuItems": [...]
  }
]
```

#### Get Restaurant by ID
```http
GET /api/restaurants/{id}

Response (200 OK):
{
  "id": 1,
  "name": "Pizza Palace",
  "description": "Best Italian pizzas in town",
  "address": "456 Food Street",
  "phone": "9876543210",
  "cuisine": "Italian",
  "rating": 4.5,
  "isOpen": true,
  "imageUrl": "https://example.com/pizza.jpg",
  "menuItems": [
    {
      "id": 1,
      "name": "Margherita Pizza",
      "description": "Classic cheese pizza",
      "price": 299.00,
      "category": "Pizza",
      "isAvailable": true,
      "imageUrl": "https://example.com/margherita.jpg",
      "restaurantId": 1
    }
  ]
}
```

#### Create Restaurant (Admin/Owner)
```http
POST /api/restaurants
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "name": "Pizza Palace",
  "description": "Best Italian pizzas in town",
  "address": "456 Food Street",
  "phone": "9876543210",
  "cuisine": "Italian",
  "imageUrl": "https://example.com/pizza.jpg"
}

Response (201 Created):
{
  "id": 1,
  "name": "Pizza Palace",
  ...
}
```

#### Get Restaurant Menu
```http
GET /api/restaurants/{restaurantId}/menu

Response (200 OK):
[
  {
    "id": 1,
    "name": "Margherita Pizza",
    "description": "Classic cheese pizza with tomato sauce",
    "price": 299.00,
    "category": "Pizza",
    "isAvailable": true,
    "imageUrl": "https://example.com/margherita.jpg",
    "restaurantId": 1
  },
  {
    "id": 2,
    "name": "Pepperoni Pizza",
    "description": "Pizza with pepperoni toppings",
    "price": 399.00,
    "category": "Pizza",
    "isAvailable": true,
    "imageUrl": "https://example.com/pepperoni.jpg",
    "restaurantId": 1
  }
]
```

#### Add Menu Item
```http
POST /api/restaurants/{restaurantId}/menu
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "name": "Margherita Pizza",
  "description": "Classic cheese pizza with tomato sauce",
  "price": 299.00,
  "category": "Pizza",
  "isAvailable": true,
  "imageUrl": "https://example.com/margherita.jpg"
}

Response (201 Created):
{
  "id": 1,
  "name": "Margherita Pizza",
  ...
}
```

#### Get Single Menu Item
```http
GET /api/restaurants/menu/{menuItemId}

Response (200 OK):
{
  "id": 1,
  "name": "Margherita Pizza",
  "description": "Classic cheese pizza",
  "price": 299.00,
  "category": "Pizza",
  "isAvailable": true,
  "imageUrl": "https://example.com/margherita.jpg",
  "restaurantId": 1
}
```

---

### 📦 ORDER APIs

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "userId": 1,
  "restaurantId": 1,
  "items": [
    {
      "menuItemId": 1,
      "quantity": 2
    },
    {
      "menuItemId": 2,
      "quantity": 1
    }
  ],
  "deliveryAddress": "123 Main St, Apt 4B, City"
}

Response (201 Created):
{
  "id": 1,
  "userId": 1,
  "restaurantId": 1,
  "restaurantName": "Pizza Palace",
  "items": [
    {
      "menuItemId": 1,
      "menuItemName": "Margherita Pizza",
      "quantity": 2,
      "price": 299.00
    },
    {
      "menuItemId": 2,
      "menuItemName": "Pepperoni Pizza",
      "quantity": 1,
      "price": 399.00
    }
  ],
  "totalAmount": 997.00,
  "status": "PENDING",
  "deliveryAddress": "123 Main St, Apt 4B, City",
  "createdAt": "2026-05-29T11:00:00"
}
```

#### Get Order by ID
```http
GET /api/orders/{id}
Authorization: Bearer <token>

Response (200 OK):
{
  "id": 1,
  "userId": 1,
  "restaurantId": 1,
  "restaurantName": "Pizza Palace",
  "items": [...],
  "totalAmount": 997.00,
  "status": "PENDING",
  "deliveryAddress": "123 Main St, Apt 4B, City",
  "createdAt": "2026-05-29T11:00:00"
}
```

#### Get User Orders
```http
GET /api/orders/user/{userId}
Authorization: Bearer <token>

Response (200 OK):
[
  {
    "id": 1,
    "userId": 1,
    "restaurantId": 1,
    "restaurantName": "Pizza Palace",
    "totalAmount": 997.00,
    "status": "DELIVERED",
    "createdAt": "2026-05-29T11:00:00"
  },
  {
    "id": 2,
    "userId": 1,
    "restaurantId": 2,
    "restaurantName": "Burger Joint",
    "totalAmount": 450.00,
    "status": "PREPARING",
    "createdAt": "2026-05-29T12:00:00"
  }
]
```

#### Update Order Status
```http
PATCH /api/orders/{id}/status?status=CONFIRMED
Authorization: Bearer <token>

Response (200 OK):
{
  "id": 1,
  "status": "CONFIRMED",
  ...
}
```

#### Order Status Values
```typescript
enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}
```

---

### 💳 PAYMENT APIs

#### Process Payment
```http
POST /api/payments
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "orderId": 1,
  "userId": 1,
  "amount": 997.00,
  "paymentMethod": "CREDIT_CARD"
}

Response (201 Created):
{
  "id": 1,
  "orderId": 1,
  "userId": 1,
  "amount": 997.00,
  "paymentMethod": "CREDIT_CARD",
  "status": "COMPLETED",
  "transactionId": "TXN_1234567890",
  "createdAt": "2026-05-29T11:05:00"
}
```

#### Get Payment by ID
```http
GET /api/payments/{id}
Authorization: Bearer <token>

Response (200 OK):
{
  "id": 1,
  "orderId": 1,
  "userId": 1,
  "amount": 997.00,
  "paymentMethod": "CREDIT_CARD",
  "status": "COMPLETED",
  "transactionId": "TXN_1234567890",
  "createdAt": "2026-05-29T11:05:00"
}
```

#### Get Payment by Order
```http
GET /api/payments/order/{orderId}
Authorization: Bearer <token>

Response (200 OK):
{
  "id": 1,
  "orderId": 1,
  ...
}
```

#### Get User Payments
```http
GET /api/payments/user/{userId}
Authorization: Bearer <token>

Response (200 OK):
[
  {
    "id": 1,
    "orderId": 1,
    "amount": 997.00,
    "status": "COMPLETED",
    ...
  }
]
```

#### Payment Method Values
```typescript
enum PaymentMethod {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  UPI = 'UPI',
  CASH_ON_DELIVERY = 'CASH_ON_DELIVERY',
  WALLET = 'WALLET'
}
```

#### Payment Status Values
```typescript
enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}
```

---

## 6. TypeScript Interfaces

Create these interfaces in your Angular app:

```typescript
// src/app/models/user.model.ts

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: UserRole;
  createdAt: string;
}

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  RESTAURANT_OWNER = 'RESTAURANT_OWNER',
  DELIVERY_PARTNER = 'DELIVERY_PARTNER',
  ADMIN = 'ADMIN'
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: User;
}
```

```typescript
// src/app/models/restaurant.model.ts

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
```

```typescript
// src/app/models/order.model.ts

export interface Order {
  id: number;
  userId: number;
  restaurantId: number;
  restaurantName: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  deliveryAddress: string;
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
```

```typescript
// src/app/models/payment.model.ts

export interface Payment {
  id: number;
  orderId: number;
  userId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  transactionId: string;
  createdAt: string;
}

export interface CreatePaymentRequest {
  orderId: number;
  userId: number;
  amount: number;
  paymentMethod: PaymentMethod;
}

export enum PaymentMethod {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  UPI = 'UPI',
  CASH_ON_DELIVERY = 'CASH_ON_DELIVERY',
  WALLET = 'WALLET'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}
```

```typescript
// src/app/models/cart.model.ts (Frontend Only)

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Cart {
  restaurantId: number;
  restaurantName: string;
  items: CartItem[];
  totalAmount: number;
}
```

---

## 7. Angular Services Structure

### Recommended Project Structure
```
src/app/
├── core/
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── restaurant.service.ts
│   │   ├── order.service.ts
│   │   ├── payment.service.ts
│   │   └── cart.service.ts
│   ├── guards/
│   │   └── auth.guard.ts
│   ├── interceptors/
│   │   └── auth.interceptor.ts
│   └── models/
│       ├── user.model.ts
│       ├── restaurant.model.ts
│       ├── order.model.ts
│       └── payment.model.ts
├── features/
│   ├── auth/
│   │   ├── login/
│   │   └── register/
│   ├── home/
│   ├── restaurants/
│   │   ├── restaurant-list/
│   │   └── restaurant-detail/
│   ├── cart/
│   ├── checkout/
│   ├── orders/
│   │   ├── order-list/
│   │   └── order-detail/
│   └── profile/
└── shared/
    ├── components/
    │   ├── header/
    │   ├── footer/
    │   └── menu-item-card/
    └── pipes/
```

### Service Examples

```typescript
// src/app/core/services/auth.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = '/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      this.currentUserSubject.next(JSON.parse(user));
    }
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/register`, request)
      .pipe(tap(response => this.handleAuthResponse(response)));
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/login`, request)
      .pipe(tap(response => this.handleAuthResponse(response)));
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private handleAuthResponse(response: AuthResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
  }
}
```

```typescript
// src/app/core/services/restaurant.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Restaurant, MenuItem, CreateRestaurantRequest, CreateMenuItemRequest } from '../models/restaurant.model';

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  private baseUrl = '/api/restaurants';

  constructor(private http: HttpClient) {}

  getAllRestaurants(): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(this.baseUrl);
  }

  getRestaurantById(id: number): Observable<Restaurant> {
    return this.http.get<Restaurant>(`${this.baseUrl}/${id}`);
  }

  createRestaurant(request: CreateRestaurantRequest): Observable<Restaurant> {
    return this.http.post<Restaurant>(this.baseUrl, request);
  }

  getMenuItems(restaurantId: number): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.baseUrl}/${restaurantId}/menu`);
  }

  getMenuItemById(id: number): Observable<MenuItem> {
    return this.http.get<MenuItem>(`${this.baseUrl}/menu/${id}`);
  }

  addMenuItem(restaurantId: number, request: CreateMenuItemRequest): Observable<MenuItem> {
    return this.http.post<MenuItem>(`${this.baseUrl}/${restaurantId}/menu`, request);
  }
}
```

```typescript
// src/app/core/services/order.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, CreateOrderRequest, OrderStatus } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private baseUrl = '/api/orders';

  constructor(private http: HttpClient) {}

  createOrder(request: CreateOrderRequest): Observable<Order> {
    return this.http.post<Order>(this.baseUrl, request);
  }

  getOrderById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}/${id}`);
  }

  getUserOrders(userId: number): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.baseUrl}/user/${userId}`);
  }

  updateOrderStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${this.baseUrl}/${id}/status?status=${status}`, {});
  }
}
```

```typescript
// src/app/core/services/payment.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Payment, CreatePaymentRequest } from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private baseUrl = '/api/payments';

  constructor(private http: HttpClient) {}

  processPayment(request: CreatePaymentRequest): Observable<Payment> {
    return this.http.post<Payment>(this.baseUrl, request);
  }

  getPaymentById(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.baseUrl}/${id}`);
  }

  getPaymentByOrderId(orderId: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.baseUrl}/order/${orderId}`);
  }

  getUserPayments(userId: number): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.baseUrl}/user/${userId}`);
  }
}
```

```typescript
// src/app/core/services/cart.service.ts (Frontend Only - No Backend)

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Cart, CartItem } from '../models/cart.model';
import { MenuItem } from '../models/restaurant.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private cart: Cart | null = null;
  private cartSubject = new BehaviorSubject<Cart | null>(null);
  public cart$ = this.cartSubject.asObservable();

  addToCart(menuItem: MenuItem, restaurantId: number, restaurantName: string): void {
    // If cart is empty or different restaurant, create new cart
    if (!this.cart || this.cart.restaurantId !== restaurantId) {
      this.cart = {
        restaurantId,
        restaurantName,
        items: [],
        totalAmount: 0
      };
    }

    // Check if item already exists
    const existingItem = this.cart.items.find(item => item.menuItem.id === menuItem.id);
    if (existingItem) {
      existingItem.quantity++;
    } else {
      this.cart.items.push({ menuItem, quantity: 1 });
    }

    this.updateTotal();
    this.cartSubject.next(this.cart);
  }

  removeFromCart(menuItemId: number): void {
    if (!this.cart) return;
    this.cart.items = this.cart.items.filter(item => item.menuItem.id !== menuItemId);
    this.updateTotal();
    this.cartSubject.next(this.cart);
  }

  updateQuantity(menuItemId: number, quantity: number): void {
    if (!this.cart) return;
    const item = this.cart.items.find(item => item.menuItem.id === menuItemId);
    if (item) {
      item.quantity = quantity;
      if (item.quantity <= 0) {
        this.removeFromCart(menuItemId);
      }
    }
    this.updateTotal();
    this.cartSubject.next(this.cart);
  }

  clearCart(): void {
    this.cart = null;
    this.cartSubject.next(null);
  }

  private updateTotal(): void {
    if (!this.cart) return;
    this.cart.totalAmount = this.cart.items.reduce(
      (total, item) => total + (item.menuItem.price * item.quantity), 0
    );
  }
}
```

### HTTP Interceptor for JWT

```typescript
// src/app/core/interceptors/auth.interceptor.ts

import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();
    
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    
    return next.handle(request);
  }
}
```

### Auth Guard

```typescript
// src/app/core/guards/auth.guard.ts

import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.isLoggedIn()) {
      return true;
    }
    this.router.navigate(['/login']);
    return false;
  }
}
```

---

## 8. Application Flow & Pages

### 🏠 Pages to Build

| Page | Route | Description | Auth Required |
|------|-------|-------------|---------------|
| **Home** | `/` | Landing page with featured restaurants | No |
| **Login** | `/login` | User login form | No |
| **Register** | `/register` | User registration form | No |
| **Restaurants** | `/restaurants` | List of all restaurants | No |
| **Restaurant Detail** | `/restaurants/:id` | Restaurant with menu | No |
| **Cart** | `/cart` | Shopping cart | Yes |
| **Checkout** | `/checkout` | Order & payment | Yes |
| **My Orders** | `/orders` | User's order history | Yes |
| **Order Detail** | `/orders/:id` | Single order details | Yes |
| **Profile** | `/profile` | User profile | Yes |

### 📱 User Journey Flow

```
1. HOME PAGE
   └── Browse featured restaurants
   └── Search restaurants by name/cuisine

2. RESTAURANT LIST
   └── View all restaurants with ratings
   └── Filter by cuisine, rating, open status

3. RESTAURANT DETAIL
   └── View restaurant info
   └── Browse menu items by category
   └── Add items to cart

4. CART
   └── View cart items
   └── Update quantities
   └── See total amount
   └── Proceed to checkout

5. CHECKOUT (Login Required)
   └── Enter/confirm delivery address
   └── Select payment method
   └── Place order

6. ORDER CONFIRMATION
   └── View order details
   └── Track order status

7. MY ORDERS
   └── View order history
   └── Track current orders
   └── View past orders
```

### 🎨 Component Hierarchy

```
AppComponent
├── HeaderComponent (navbar, user menu, cart icon)
├── RouterOutlet
│   ├── HomeComponent
│   │   └── FeaturedRestaurantsComponent
│   ├── LoginComponent
│   ├── RegisterComponent
│   ├── RestaurantListComponent
│   │   └── RestaurantCardComponent (repeated)
│   ├── RestaurantDetailComponent
│   │   ├── RestaurantInfoComponent
│   │   └── MenuListComponent
│   │       └── MenuItemCardComponent (repeated)
│   ├── CartComponent
│   │   └── CartItemComponent (repeated)
│   ├── CheckoutComponent
│   │   ├── DeliveryAddressComponent
│   │   └── PaymentFormComponent
│   ├── OrderListComponent
│   │   └── OrderCardComponent (repeated)
│   ├── OrderDetailComponent
│   │   └── OrderStatusTrackerComponent
│   └── ProfileComponent
└── FooterComponent
```

---

## 9. Error Handling

### HTTP Error Response Format
```typescript
// Expected error response format
{
  "timestamp": "2026-05-29T11:00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Email already exists",
  "path": "/api/auth/register"
}
```

### Common Error Codes

| Status | Meaning | Action |
|--------|---------|--------|
| 400 | Bad Request | Show validation errors |
| 401 | Unauthorized | Redirect to login |
| 403 | Forbidden | Show access denied |
| 404 | Not Found | Show not found page |
| 500 | Server Error | Show generic error |

### Error Interceptor

```typescript
// src/app/core/interceptors/error.interceptor.ts

import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private router: Router) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          this.router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }
}
```

---

## 10. Sample API Calls

### Complete Order Flow Example

```typescript
// 1. User logs in
this.authService.login({ email: 'john@example.com', password: 'password123' })
  .subscribe(response => {
    console.log('Logged in:', response.user.name);
  });

// 2. Browse restaurants
this.restaurantService.getAllRestaurants()
  .subscribe(restaurants => {
    console.log('Restaurants:', restaurants);
  });

// 3. Get restaurant menu
this.restaurantService.getMenuItems(1)
  .subscribe(menuItems => {
    console.log('Menu:', menuItems);
  });

// 4. Add to cart (frontend only)
this.cartService.addToCart(menuItem, restaurantId, restaurantName);

// 5. Create order
const orderRequest: CreateOrderRequest = {
  userId: 1,
  restaurantId: 1,
  items: [
    { menuItemId: 1, quantity: 2 },
    { menuItemId: 2, quantity: 1 }
  ],
  deliveryAddress: '123 Main St, City'
};

this.orderService.createOrder(orderRequest)
  .subscribe(order => {
    console.log('Order created:', order.id);
    
    // 6. Process payment
    const paymentRequest: CreatePaymentRequest = {
      orderId: order.id,
      userId: order.userId,
      amount: order.totalAmount,
      paymentMethod: PaymentMethod.CREDIT_CARD
    };
    
    this.paymentService.processPayment(paymentRequest)
      .subscribe(payment => {
        console.log('Payment completed:', payment.transactionId);
        // Clear cart and navigate to order confirmation
        this.cartService.clearCart();
        this.router.navigate(['/orders', order.id]);
      });
  });
```

---

## 📝 Quick Reference

### API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/users/{id}` | Get user by ID |
| GET | `/api/users` | Get all users |
| GET | `/api/restaurants` | Get all restaurants |
| GET | `/api/restaurants/{id}` | Get restaurant by ID |
| POST | `/api/restaurants` | Create restaurant |
| GET | `/api/restaurants/{id}/menu` | Get restaurant menu |
| POST | `/api/restaurants/{id}/menu` | Add menu item |
| GET | `/api/restaurants/menu/{id}` | Get menu item by ID |
| POST | `/api/orders` | Create order |
| GET | `/api/orders/{id}` | Get order by ID |
| GET | `/api/orders/user/{userId}` | Get user orders |
| PATCH | `/api/orders/{id}/status` | Update order status |
| POST | `/api/payments` | Process payment |
| GET | `/api/payments/{id}` | Get payment by ID |
| GET | `/api/payments/order/{orderId}` | Get payment by order |
| GET | `/api/payments/user/{userId}` | Get user payments |

### Environment Configuration

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080'
};

// src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://api.yourfooddelivery.com'
};
```

---

## 🚀 Getting Started

### Prerequisites
1. **Backend services running:**
   - Eureka Server (8761)
   - API Gateway (8080)
   - User Service (8081)
   - Restaurant Service (8082)
   - Order Service (8083)
   - Payment Service (8084)
   - MySQL Database

2. **Start order:**
   ```bash
   1. Start MySQL
   2. Start Eureka Server
   3. Start Config Server (if applicable)
   4. Start all microservices
   5. Start API Gateway
   ```

### Angular Setup
```bash
# Create new Angular project
ng new food-delivery-frontend

# Install dependencies
cd food-delivery-frontend
npm install

# Generate components and services
ng g module core
ng g service core/services/auth
ng g service core/services/restaurant
ng g service core/services/order
ng g service core/services/payment
ng g service core/services/cart

ng g module features/auth
ng g component features/auth/login
ng g component features/auth/register

ng g module features/restaurants
ng g component features/restaurants/restaurant-list
ng g component features/restaurants/restaurant-detail

ng g module features/orders
ng g component features/orders/order-list
ng g component features/orders/order-detail

ng g component features/cart
ng g component features/checkout
ng g component features/profile

# Run the application
ng serve
```

---

## 📞 Support

For any questions about the backend APIs:
- Check the API Gateway logs at port 8080
- Check individual service logs
- Verify Eureka dashboard at http://localhost:8761

---

**Document Version:** 1.0  
**Last Updated:** May 29, 2026  
**Backend Status:** ✅ Complete and Running

