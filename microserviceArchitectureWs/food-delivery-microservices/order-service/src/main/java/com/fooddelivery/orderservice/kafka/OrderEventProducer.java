package com.fooddelivery.orderservice.kafka;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class OrderEventProducer {

    private static final Logger log = LoggerFactory.getLogger(OrderEventProducer.class);
    private final KafkaTemplate<String, OrderEvent> kafkaTemplate;
    private static final String TOPIC = "order-events";

    public OrderEventProducer(KafkaTemplate<String, OrderEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendOrderEvent(OrderEvent event) {
        try {
            log.info("Sending order event: {}", event);
            kafkaTemplate.send(TOPIC, event);
            log.info("Order event sent successfully for order: {}", event.getOrderId());
        } catch (Exception e) {
            log.error("Failed to send order event to Kafka for order: {}. Error: {}", 
                event.getOrderId(), e.getMessage());
            // Don't throw exception - order is already saved, just log the error
            // The notification can be retried later or sent through other means
        }
    }
}