# Restaurant Owner End-to-End Flow

## Overview
This document describes the complete flow for restaurant owners to register, login, and manage their restaurants.

---

## End-to-End Flow

### Step 1: Register as Restaurant Owner

**Endpoint:** `POST http://localhost:8080/api/auth/register`

**Request Body:**
```json
{
  "name": "John Restaurant Owner",
  "email": "john.owner@example.com",
  "password": "password123",
  "phone": "9876543210",
  "address": "123 Restaurant Street",
  "role": "RESTAURANT_OWNER"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "user": {
    "id": 5,
    "name": "John Restaurant Owner",
    "email": "john.owner@example.com",
    "phone": "9876543210",
    "address": "123 Restaurant Street",
    "role": "RESTAURANT_OWNER",
    "createdAt": "2026-06-01T10:00:00"
  }
}
```

**Note:** Save the `user.id` - this is your `ownerId` for restaurant operations.

---

### Step 2: Login as Restaurant Owner

**Endpoint:** `POST http://localhost:8080/api/auth/login`

**Request Body:**
```json
{
  "email": "john.owner@example.com",
  "password": "password123"
}
```

**Response:** Same as registration response with JWT token.

---

### Step 3: Create a Restaurant

**Endpoint:** `POST http://localhost:8080/api/restaurants/owner/{ownerId}`

**Example:** `POST http://localhost:8080/api/restaurants/owner/5`

**Request Body:**
```json
{
  "name": "John's Pizza Palace",
  "description": "Best pizza in town",
  "address": "456 Food Court",
  "phone": "9876543211",
  "cuisine": "Italian",
  "imageUrl": "https://example.com/pizza.jpg"
}
```

**Response:**
```json
{
  "id": 1,
  "ownerId": 5,
  "name": "John's Pizza Palace",
  "description": "Best pizza in town",
  "address": "456 Food Court",
  "phone": "9876543211",
  "cuisine": "Italian",
  "rating": 0.0,
  "isOpen": true,
  "imageUrl": "https://example.com/pizza.jpg"
}
```

---

### Step 4: Get My Restaurants

**Endpoint:** `GET http://localhost:8080/api/restaurants/owner/{ownerId}`

**Example:** `GET http://localhost:8080/api/restaurants/owner/5`

**Response:**
```json
[
  {
    "id": 1,
    "ownerId": 5,
    "name": "John's Pizza Palace",
    "description": "Best pizza in town",
    ...
  }
]
```

---

### Step 5: Add Menu Items

**Endpoint:** `POST http://localhost:8080/api/restaurants/{restaurantId}/owner/{ownerId}/menu`

**Example:** `POST http://localhost:8080/api/restaurants/1/owner/5/menu`

**Request Body:**
```json
{
  "name": "Margherita Pizza",
  "description": "Classic tomato and mozzarella",
  "price": 299.00,
  "category": "Pizza",
  "imageUrl": "https://example.com/margherita.jpg"
}
```

**Response:**
```json
{
  "id": 1,
  "name": "Margherita Pizza",
  "description": "Classic tomato and mozzarella",
  "price": 299.00,
  "category": "Pizza",
  "isAvailable": true,
  "imageUrl": "https://example.com/margherita.jpg",
  "restaurantId": 1
}
```

---

### Step 6: Update Restaurant

**Endpoint:** `PUT http://localhost:8080/api/restaurants/{restaurantId}/owner/{ownerId}`

**Example:** `PUT http://localhost:8080/api/restaurants/1/owner/5`

**Request Body:**
```json
{
  "name": "John's Pizza Palace - Updated",
  "description": "Now with more toppings!",
  "address": "456 Food Court",
  "phone": "9876543211",
  "cuisine": "Italian",
  "isOpen": true
}
```

---

### Step 7: Toggle Restaurant Open/Close

**Endpoint:** `PATCH http://localhost:8080/api/restaurants/{restaurantId}/owner/{ownerId}/toggle-status`

**Example:** `PATCH http://localhost:8080/api/restaurants/1/owner/5/toggle-status`

---

### Step 8: Update Menu Item

**Endpoint:** `PUT http://localhost:8080/api/restaurants/menu/{menuItemId}/owner/{ownerId}`

**Example:** `PUT http://localhost:8080/api/restaurants/menu/1/owner/5`

**Request Body:**
```json
{
  "name": "Margherita Pizza",
  "description": "Classic tomato and mozzarella - Now bigger!",
  "price": 349.00,
  "category": "Pizza",
  "isAvailable": true
}
```

---

### Step 9: Delete Menu Item

**Endpoint:** `DELETE http://localhost:8080/api/restaurants/menu/{menuItemId}/owner/{ownerId}`

**Example:** `DELETE http://localhost:8080/api/restaurants/menu/1/owner/5`

---

### Step 10: Delete Restaurant

**Endpoint:** `DELETE http://localhost:8080/api/restaurants/{restaurantId}/owner/{ownerId}`

**Example:** `DELETE http://localhost:8080/api/restaurants/1/owner/5`

---

## API Summary

| Operation | Method | Endpoint |
|-----------|--------|----------|
| Register | POST | `/api/auth/register` |
| Login | POST | `/api/auth/login` |
| Create Restaurant | POST | `/api/restaurants/owner/{ownerId}` |
| Get My Restaurants | GET | `/api/restaurants/owner/{ownerId}` |
| Update Restaurant | PUT | `/api/restaurants/{id}/owner/{ownerId}` |
| Toggle Open/Close | PATCH | `/api/restaurants/{id}/owner/{ownerId}/toggle-status` |
| Delete Restaurant | DELETE | `/api/restaurants/{id}/owner/{ownerId}` |
| Add Menu Item | POST | `/api/restaurants/{id}/owner/{ownerId}/menu` |
| Update Menu Item | PUT | `/api/restaurants/menu/{id}/owner/{ownerId}` |
| Delete Menu Item | DELETE | `/api/restaurants/menu/{id}/owner/{ownerId}` |

---

## User Roles

| Role | Description |
|------|-------------|
| `CUSTOMER` | Regular customer (default) |
| `RESTAURANT_OWNER` | Can manage restaurants |
| `DELIVERY_PARTNER` | Delivery driver |
| `ADMIN` | System administrator |

---

## Security Notes

1. The `ownerId` in the URL must match the logged-in user's ID
2. Owners can only manage their own restaurants
3. Attempting to modify another owner's restaurant returns a 403 error
4. JWT token should be included in all authenticated requests

**Authorization Header:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```
