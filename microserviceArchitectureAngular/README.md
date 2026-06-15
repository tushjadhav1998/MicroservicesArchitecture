# Food Delivery Frontend - Angular Application

A modern, responsive Angular frontend for the Food Delivery microservices platform.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm 9+
- Angular CLI 17+

### Installation

```bash
# Navigate to project directory
cd microserviceArchitectureAngular

# Install dependencies
npm install

# Start development server
npm start
```

The application will be available at `http://localhost:4200`

### Backend Services Required

Make sure the following backend services are running:

| Service | Port |
|---------|------|
| API Gateway | 8080 |
| Eureka Server | 8761 |
| User Service | 8081 |
| Restaurant Service | 8082 |
| Order Service | 8083 |
| Payment Service | 8084 |

## 📁 Project Structure

```
src/app/
├── core/                    # Core singleton services, guards, interceptors
│   ├── guards/
│   │   ├── auth.guard.ts
│   │   └── guest.guard.ts
│   ├── interceptors/
│   │   ├── auth.interceptor.ts
│   │   └── error.interceptor.ts
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── restaurant.model.ts
│   │   ├── order.model.ts
│   │   ├── payment.model.ts
│   │   └── cart.model.ts
│   └── services/
│       ├── auth.service.ts
│       ├── restaurant.service.ts
│       ├── order.service.ts
│       ├── payment.service.ts
│       └── cart.service.ts
├── features/                # Feature modules (lazy loaded)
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
└── shared/                  # Shared components, pipes, directives
    ├── components/
    │   ├── header/
    │   ├── footer/
    │   └── menu-item-card/
    └── shared.module.ts
```

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start dev server with proxy to backend |
| `npm run build` | Build production bundle |
| `npm run watch` | Build in watch mode |
| `npm test` | Run unit tests |

## 🌐 API Proxy Configuration

The application uses a proxy to forward API requests to the backend API Gateway. See `proxy.conf.json`:

```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```

## 📱 Features

- **Authentication**: User registration, login, JWT token management
- **Restaurant Browsing**: View all restaurants, filter by cuisine, search
- **Menu Management**: View restaurant menus, add items to cart
- **Shopping Cart**: Add/remove items, update quantities, persistent storage
- **Checkout**: Multi-step checkout process with address and payment
- **Order Management**: View order history, track order status
- **User Profile**: View and edit user profile information

## 🛡️ Route Guards

- `AuthGuard`: Protects routes requiring authentication
- `GuestGuard`: Redirects logged-in users away from login/register pages

## 🔐 Authentication Flow

1. User registers/logs in via `/api/auth/register` or `/api/auth/login`
2. JWT token is stored in localStorage
3. `AuthInterceptor` automatically adds token to all API requests
4. `ErrorInterceptor` handles 401 errors and redirects to login

## 🎨 Styling

- Custom SCSS with CSS variables for theming
- Responsive design with mobile-first approach
- Material Icons for iconography
- Inter font family

## 📝 Environment Configuration

### Development (`environment.ts`)
```typescript
export const environment = {
  production: false,
  apiUrl: '/api'
};
```

### Production (`environment.prod.ts`)
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.yourfooddelivery.com/api'
};
```

## 🐛 Troubleshooting

### CORS Issues
If you encounter CORS issues, ensure the API Gateway has CORS enabled or use the proxy configuration.

### API Connection Failed
1. Verify all backend services are running
2. Check the API Gateway is accessible at `http://localhost:8080`
3. Review browser console for detailed error messages

## 📄 License

MIT License
