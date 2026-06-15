# Kafka Configuration & Usage - Notification Service

## Overview
The **Notification Service** uses Apache Kafka as a message broker to consume order events from other microservices (primarily the Order Service). When an order event occurs, the notification service receives it via Kafka and sends notifications to users.

---

## 1. KAFKA USAGE (Purpose)

### Consumer Pattern
- **Role**: Message Consumer
- **Topic**: `order-events`
- **Consumer Group**: `notification-group`
- **Purpose**: Listen for order-related events published by the Order Service and trigger notifications

### Data Flow
```
Order Service (Producer) 
    ↓ (publishes OrderEvent)
Kafka Topic: "order-events"
    ↓ (consumes)
Notification Service (Consumer)
    ↓
NotificationService.sendOrderNotification()
    ↓
Send Email/SMS to User
```

### OrderEvent Message Structure
```json
{
  "orderId": 123,
  "userId": 456,
  "userEmail": "user@example.com",
  "status": "CONFIRMED|PREPARING|READY|DELIVERED",
  "totalAmount": 25.99,
  "restaurantName": "Pizza Palace"
}
```

---

## 2. KAFKA CONFIGURATION

### Configuration Location
**File**: `src/main/resources/application.yml`

### Configuration Details

```yaml
spring:
  kafka:
    # Kafka Broker Connection
    bootstrap-servers: localhost:9092
    
    # Consumer Configuration
    consumer:
      group-id: notification-group          # Consumer group ID
      auto-offset-reset: earliest           # Start from earliest message if offset not found
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.JsonDeserializer
      properties:
        spring.json.trusted.packages: "*"   # Trust all packages for JSON deserialization
```

### Configuration Breakdown

| Property | Value | Purpose |
|----------|-------|---------|
| `bootstrap-servers` | `localhost:9092` | Kafka broker address and port |
| `consumer.group-id` | `notification-group` | Identifies the consumer group |
| `auto-offset-reset` | `earliest` | Start reading from the beginning if no offset exists |
| `key-deserializer` | `StringDeserializer` | Deserialize message keys as Strings |
| `value-deserializer` | `JsonDeserializer` | Deserialize message values as JSON objects |
| `trusted.packages` | `*` | Allow JSON deserialization from all packages |

---

## 3. KAFKA DEPENDENCIES

### Maven Dependencies (pom.xml)

```xml
<dependency>
    <groupId>org.springframework.kafka</groupId>
    <artifactId>spring-kafka</artifactId>
</dependency>
```

### Spring Boot Version: 3.2.0
- **Parent**: `spring-boot-starter-parent:3.2.0`
- **Spring Cloud**: `2023.0.0`

### What `spring-kafka` Provides
- **KafkaTemplate**: For publishing messages (not used here)
- **@KafkaListener**: Annotation for consuming messages ✓ (Used)
- **KafkaListenerContainerFactory**: Factory for creating message listeners
- **Serialization/Deserialization**: JSON, String, Avro support
- **Error Handling**: Built-in retry and error handling mechanisms

### Transitive Dependencies (Included with spring-kafka)
- `apache-kafka-clients`: Core Kafka client library
- `spring-retry`: For retry mechanisms
- `spring-context`: Spring core framework
- `spring-messaging`: Spring messaging infrastructure

---

## 4. IMPLEMENTATION DETAILS

### Consumer Class: OrderEventConsumer

```java
@Service
public class OrderEventConsumer {
    private final NotificationService notificationService;

    @KafkaListener(topics = "order-events", groupId = "notification-group")
    public void consumeOrderEvent(OrderEvent event) {
        log.info("Received order event: {}", event);
        notificationService.sendOrderNotification(event);
    }
}
```

### Annotation: @KafkaListener
- **topics**: Specifies which Kafka topic to listen to (`order-events`)
- **groupId**: Associates this consumer with the `notification-group` consumer group
- **Message Format**: Automatically deserializes JSON to `OrderEvent` object

### Processing Flow
1. Kafka publishes `OrderEvent` message to `order-events` topic
2. `@KafkaListener` method receives the message
3. JSON deserializer converts JSON to `OrderEvent` object
4. `NotificationService.sendOrderNotification()` is called
5. Notification is sent (logs for now, email/SMS in production)

---

## 5. RELATED SERVICES & ARCHITECTURE

### Order Service
- **Role**: Producer (publishes order events)
- **Topic**: Publishes to `order-events`
- **Events**: Triggered when order is created/updated

### Notification Service
- **Role**: Consumer (listens for order events)
- **Topic**: Consumes from `order-events`
- **Action**: Sends notifications to users

### Eureka Server
- Service discovery
- Both services register with Eureka
- Enables service-to-service communication

---

## 6. LOGGING CONFIGURATION

```yaml
logging:
  level:
    org.springframework.kafka: WARN    # Kafka logs level
    org.apache.kafka: WARN             # Kafka client logs level
```

Kafka logging is set to WARN to reduce console noise in production.

---

## 7. KEY POINTS

✅ **Consumer Pattern**: Only consumes messages, doesn't produce
✅ **Event-Driven**: Decoupled architecture between Order and Notification services
✅ **JSON Serialization**: OrderEvent is serialized/deserialized as JSON
✅ **Auto-Offset**: Restarts from earliest message if consumer group is new
✅ **Single Topic**: All order events flow through `order-events` topic
✅ **Scaling**: Multiple notification-service instances can share `notification-group`

---
   ljd;kqwgf;f;oqefh----------------------saga paaterns----
## 8. PRODUCTION CONSIDERATIONS

- [ ] Enable SSL/TLS for Kafka connections
- [ ] Configure message retention policies
- [ ] Set up Kafka monitoring and alerting
- [ ] Implement actual email/SMS delivery
- [ ] Add error handling with DLQ (Dead Letter Queue)
- [ ] Configure connection pooling and timeouts
- [ ] Add message schema validation with Schema Registry

