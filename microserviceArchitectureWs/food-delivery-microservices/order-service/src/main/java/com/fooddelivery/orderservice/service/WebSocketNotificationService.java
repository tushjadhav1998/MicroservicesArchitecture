package com.fooddelivery.orderservice.service;

import com.fooddelivery.orderservice.dto.OrderResponseDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

/**
 * Service for sending real-time order updates via WebSocket.
 */
@Service
public class WebSocketNotificationService {
    private static final Logger log = LoggerFactory.getLogger(WebSocketNotificationService.class);
    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketNotificationService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    /**
     * Notify user about order status change.
     * Sends to /topic/orders/{userId} for customer updates.
     */
    public void notifyOrderStatusChange(OrderResponseDTO order) {
        String userDestination = "/topic/orders/user/" + order.getUserId();
        String restaurantDestination = "/topic/orders/restaurant/" + order.getRestaurantId();
        
        log.info("Sending WebSocket notification for order {} status {} to user {} and restaurant {}", 
                 order.getId(), order.getStatus(), order.getUserId(), order.getRestaurantId());
        
        // Notify customer
        messagingTemplate.convertAndSend(userDestination, order);
        
        // Notify restaurant owner
        messagingTemplate.convertAndSend(restaurantDestination, order);
        
        // Broadcast to admins
        messagingTemplate.convertAndSend("/topic/orders/all", order);
    }

    /**
     * Notify about new order (for restaurant dashboard).
     */
    public void notifyNewOrder(OrderResponseDTO order) {
        String restaurantDestination = "/topic/orders/restaurant/" + order.getRestaurantId() + "/new";
        
        log.info("Sending new order notification for order {} to restaurant {}", 
                 order.getId(), order.getRestaurantId());
        
        messagingTemplate.convertAndSend(restaurantDestination, order);
        
        // Also send to the general restaurant channel
        messagingTemplate.convertAndSend("/topic/orders/restaurant/" + order.getRestaurantId(), order);
    }
}
