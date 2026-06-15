# API Testing Guide

## Sample API Requests

### 1. User Service (Port 8081)

#### Register User
```
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210",
  "address": "123 Main St, City"
}
```

#### Login
```
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### 2. Restaurant Service (Port 8082)

#### Create Restaurant
```
POST http://localhost:8080/api/restaurants
Content-Type: application/json

{
  "name": "Pizza Palace",
  "description": "Best pizzas in town",
  "address": "456 Food Street",
  "phone": "1234567890",
  "cuisine": "Italian"
}
```

#### Add Menu Item
```
POST http://localhost:8080/api/restaurants/1/menu
Content-Type: application/json

{
  "name": "Margherita Pizza",
  "description": "Classic cheese pizza",
  "price": 299.00,
  "category": "Pizza"
}
```

### 3. Order Service (Port 8083)

#### Create Order
```
POST http://localhost:8080/api/orders
Content-Type: application/json

{
  "userId": 1,
  "restaurantId": 1,
  "items": [
    {"menuItemId": 1, "quantity": 2}
  ],
  "deliveryAddress": "123 Main St"
}
```

### 4. Payment Service (Port 8084)

#### Process Payment
```
POST http://localhost:8080/api/payments
Content-Type: application/json

{
  "orderId": 1,
  "userId": 1,
  "amount": 598.00,
  "paymentMethod": "CREDIT_CARD"
}
```
