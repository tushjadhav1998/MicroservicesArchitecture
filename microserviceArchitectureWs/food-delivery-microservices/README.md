# Food Delivery Microservices

A complete microservices-based Food Delivery application built with Spring Boot and Spring Cloud.

## Services

| Service | Port | Description |
|---------|------|-------------|
| Eureka Server | 8761 | Service Discovery |
| Config Server | 8888 | Centralized Configuration |
| API Gateway | 8080 | Entry Point / Routing |
| User Service | 8081 | User Management and JWT Auth |
| Restaurant Service | 8082 | Restaurant and Menu Management |
| Order Service | 8083 | Order Processing |
| Payment Service | 8084 | Payment Processing |
| Notification Service | 8085 | Email/SMS Notifications |

## Prerequisites

- Java 17+
- Maven 3.6+
- MySQL 8.0+
- Docker and Docker Compose (optional)

## Quick Start

### 1. Start Infrastructure
```bash
docker-compose up -d mysql kafka zookeeper
```

### 2. Start Services (in order)
```bash
# Terminal 1: Eureka Server
cd eureka-server
mvn spring-boot:run

# Terminal 2: API Gateway
cd api-gateway
mvn spring-boot:run

# Terminal 3-7: Other services
cd user-service && mvn spring-boot:run
cd restaurant-service && mvn spring-boot:run
cd order-service && mvn spring-boot:run
cd payment-service && mvn spring-boot:run
cd notification-service && mvn spring-boot:run
```

### 3. Access Eureka Dashboard
Open: http://localhost:8761
Username: admin / Password: admin
