package com.fooddelivery.notificationservice.service;

import com.fooddelivery.notificationservice.kafka.OrderEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    public void sendOrderNotification(OrderEvent event) {
        log.info("Sending notification to: {}", event.getUserEmail());
        log.info("Order #{} from {} - Status: {} - Amount: {}", 
            event.getOrderId(), event.getRestaurantName(), event.getStatus(), event.getTotalAmount());
        // In production: send actual email/SMS
        // mailSender.send(email) or smsService.send(sms)
        log.info("Notification sent successfully!");
    }
}
