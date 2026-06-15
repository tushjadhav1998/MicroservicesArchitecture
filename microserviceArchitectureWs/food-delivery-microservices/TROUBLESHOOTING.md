# Common Errors and Fixes

## 1. Connection Refused to Eureka
**Error:** Connection refused to localhost:8761
**Fix:** Start Eureka Server first before other services

## 2. Database Connection Failed
**Error:** Communications link failure
**Fix:** Ensure MySQL is running and credentials are correct

## 3. Feign Client Timeout
**Error:** Read timed out
**Fix:** Ensure target service is registered in Eureka

## 4. Kafka Connection Failed
**Error:** Connection to node -1 could not be established
**Fix:** Start Kafka and Zookeeper before Order/Notification services

## 5. Port Already in Use
**Error:** Port 8080 already in use
**Fix:** Kill process using: netstat -ano | findstr :8080

# Interview Questions

## Q1: What is Eureka?
Eureka is a service discovery server. Services register themselves and discover other services through it.

## Q2: Why use API Gateway?
Single entry point, load balancing, security, rate limiting, request routing.

## Q3: What is OpenFeign?
Declarative REST client for synchronous inter-service communication.

## Q4: Why Kafka for notifications?
Asynchronous, decoupled communication. Fire-and-forget pattern improves performance.

## Q5: Database per service - why?
Loose coupling, independent scaling, technology flexibility, fault isolation.
