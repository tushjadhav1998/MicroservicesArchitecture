package com.fooddelivery.orderservice.service;

import com.fooddelivery.orderservice.dto.*;
import com.fooddelivery.orderservice.entity.*;
import com.fooddelivery.orderservice.feign.*;
import com.fooddelivery.orderservice.kafka.*;
import com.fooddelivery.orderservice.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;

@Service
public class OrderService {
    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private final OrderRepository orderRepository;
    private final UserClient userClient;
    private final RestaurantClient restaurantClient;
    private final OrderEventProducer orderEventProducer;
    private final WebSocketNotificationService webSocketNotificationService;

    public OrderService(OrderRepository orderRepository,
                        UserClient userClient,
                        RestaurantClient restaurantClient,
                        OrderEventProducer orderEventProducer,
                        WebSocketNotificationService webSocketNotificationService) {
        this.orderRepository = orderRepository;
        this.userClient = userClient;
        this.restaurantClient = restaurantClient;
        this.orderEventProducer = orderEventProducer;
        this.webSocketNotificationService = webSocketNotificationService;
    }

    @Transactional
    public OrderResponseDTO createOrder(String userEmail, OrderRequestDTO request) {
        log.info("=== CREATE ORDER START ===");
        log.info("User email: {}, restaurantId: {}", 
                 userEmail, request.getRestaurantId());
        
        // Note: Idempotency check disabled until DB migration adds idempotency_key column
        // Step 0: Check idempotency - return existing order if already created
        // if (request.getIdempotencyKey() != null) {
        //     Optional<Order> existingOrder = orderRepository.findByIdempotencyKey(request.getIdempotencyKey());
        //     if (existingOrder.isPresent()) {
        //         log.info("Found existing order with idempotencyKey: {}, returning existing order id: {}", 
        //                  request.getIdempotencyKey(), existingOrder.get().getId());
        //         Map<String, Object> restaurant = restaurantClient.getRestaurantById(existingOrder.get().getRestaurantId());
        //         return mapToResponse(existingOrder.get(), (String)restaurant.get("name"));
        //     }
        // }
        
        // Step 1: Fetch user by email from token (secure - not from request body)
        log.info("Step 1: Fetching user by email: {}", userEmail);
        Map<String, Object> user;
        try {
            user = userClient.getUserByEmail(userEmail);
            log.info("User fetched successfully: id={}, name={}", user.get("id"), user.get("name"));
        } catch (Exception e) {
            log.error("Failed to fetch user by email: {}", e.getMessage(), e);
            throw new RuntimeException("User not found. Please login again.");
        }
        
        // Extract userId from user response
        Long userId = Long.valueOf(user.get("id").toString());
        log.info("Resolved userId: {}", userId);
        
        // Step 2: Fetch restaurant
        log.info("Step 2: Fetching restaurant with id: {}", request.getRestaurantId());
        Map<String, Object> restaurant;
        try {
            restaurant = restaurantClient.getRestaurantById(request.getRestaurantId());
            log.info("Restaurant fetched successfully: {}", restaurant.get("name"));
        } catch (Exception e) {
            log.error("Failed to fetch restaurant: {}", e.getMessage(), e);
            throw new RuntimeException("Restaurant not found");
        }
        
        // Step 3: Process menu items
        log.info("Step 3: Processing {} menu items", request.getItems() != null ? request.getItems().size() : 0);
        List<OrderItem> items = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        
        if (request.getItems() == null || request.getItems().isEmpty()) {
            log.error("No items in order request!");
            throw new RuntimeException("Order must contain at least one item");
        }
        
        for (OrderRequestDTO.OrderItemRequest itemReq : request.getItems()) {
            log.info("Fetching menu item with id: {}", itemReq.getMenuItemId());
            try {
                Map<String, Object> menuItem = restaurantClient.getMenuItemById(itemReq.getMenuItemId());
                log.info("Menu item fetched: {}", menuItem.get("name"));
                
                Object priceObj = menuItem.get("price");
                BigDecimal price = new BigDecimal(priceObj.toString());
                
                OrderItem item = new OrderItem();
                item.setMenuItemId(itemReq.getMenuItemId());
                item.setMenuItemName((String) menuItem.get("name"));
                item.setQuantity(itemReq.getQuantity());
                item.setPrice(price);
                items.add(item);
                total = total.add(price.multiply(BigDecimal.valueOf(itemReq.getQuantity())));
                log.info("Item added: name={}, price={}, quantity={}", menuItem.get("name"), price, itemReq.getQuantity());
            } catch (Exception e) {
                log.error("Failed to process menu item {}: {}", itemReq.getMenuItemId(), e.getMessage(), e);
                throw new RuntimeException("Menu item not found: " + itemReq.getMenuItemId());
            }
        }
        
        // Step 4: Create and save order
        log.info("Step 4: Creating order with total: {}", total);
        Order order = new Order();
        order.setUserId(userId);  // Use userId from token, not from request
        order.setRestaurantId(request.getRestaurantId());
        order.setTotalAmount(total);
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setIdempotencyKey(request.getIdempotencyKey()); // Set idempotency key
        
        try {
            order = orderRepository.save(order);
            log.info("Order saved with id: {}", order.getId());
        } catch (Exception e) {
            log.error("Failed to save order: {}", e.getMessage(), e);
            throw e;
        }
        
        // Step 5: Save order items
        log.info("Step 5: Saving order items");
        for (OrderItem item : items) { 
            item.setOrder(order); 
        }
        order.setOrderItems(items);
        
        try {
            order = orderRepository.save(order);
            log.info("Order items saved successfully");
        } catch (Exception e) {
            log.error("Failed to save order items: {}", e.getMessage(), e);
            throw e;
        }
        
        // Step 6: Send Kafka event
        log.info("Step 6: Sending Kafka event");
        sendOrderEvent(order, userEmail, (String) restaurant.get("name"));
        
        // Step 7: Send WebSocket notification for real-time updates
        log.info("Step 7: Sending WebSocket notification");
        OrderResponseDTO responseDTO = mapToResponse(order, (String)restaurant.get("name"));
        webSocketNotificationService.notifyNewOrder(responseDTO);
        
        log.info("=== CREATE ORDER SUCCESS === Order ID: {}", order.getId());
        return responseDTO;
    }

    public OrderResponseDTO getOrderById(Long id) {
        Order order = orderRepository.findById(id).orElseThrow(() -> new RuntimeException("Order not found"));
        Map<String, Object> restaurant = restaurantClient.getRestaurantById(order.getRestaurantId());
        return mapToResponse(order, (String)restaurant.get("name"));
    }

    public List<OrderResponseDTO> getAllOrders() {
        return orderRepository.findAll().stream().map(o -> {
            Map<String, Object> restaurant = restaurantClient.getRestaurantById(o.getRestaurantId());
            return mapToResponse(o, (String)restaurant.get("name"));
        }).toList();
    }

    public List<OrderResponseDTO> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId).stream().map(o -> {
            Map<String, Object> restaurant = restaurantClient.getRestaurantById(o.getRestaurantId());
            return mapToResponse(o, (String)restaurant.get("name"));
        }).toList();
    }

    public List<OrderResponseDTO> getOrdersByRestaurantId(Long restaurantId) {
        log.info("Fetching orders for restaurant: {}", restaurantId);
        return orderRepository.findByRestaurantId(restaurantId).stream().map(o -> {
            Map<String, Object> restaurant = restaurantClient.getRestaurantById(o.getRestaurantId());
            return mapToResponse(o, (String)restaurant.get("name"));
        }).toList();
    }

    public List<OrderResponseDTO> getOrdersByUserEmail(String email) {
        // Get user by email first
        Map<String, Object> user = userClient.getUserByEmail(email);
        Long userId = Long.valueOf(user.get("id").toString());
        return getOrdersByUserId(userId);
    }

    @Transactional
    public OrderResponseDTO updateOrderStatus(Long id, String status) {
        return updateOrderStatus(id, status, null);
    }

    @Transactional
    public OrderResponseDTO updateOrderStatus(Long id, String status, String reason) {
        log.info("Updating order {} status to {}", id, status);
        
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        Order.OrderStatus currentStatus = order.getStatus();
        Order.OrderStatus newStatus;
        
        try {
            newStatus = Order.OrderStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid order status: " + status);
        }
        
        // Validate status transition
        if (!Order.OrderStatus.isValidTransition(currentStatus, newStatus)) {
            throw new RuntimeException(
                String.format("Invalid status transition from %s to %s", currentStatus, newStatus)
            );
        }
        
        order.setStatus(newStatus);
        
        // Capture cancellation/rejection reason
        if (newStatus == Order.OrderStatus.CANCELLED && reason != null) {
            order.setCancellationReason(reason);
        }
        
        try {
            order = orderRepository.save(order);
        } catch (ObjectOptimisticLockingFailureException e) {
            log.error("Concurrent modification detected for order {}", id);
            throw new RuntimeException("Order was modified by another user. Please refresh and try again.");
        }
        
        // Send Kafka event for status change
        Map<String, Object> restaurant = restaurantClient.getRestaurantById(order.getRestaurantId());
        Map<String, Object> user = userClient.getUserById(order.getUserId());
        String userEmail = (String) user.get("email");
        sendOrderEvent(order, userEmail, (String) restaurant.get("name"));
        
        // Send WebSocket notification for real-time updates
        OrderResponseDTO responseDTO = mapToResponse(order, (String)restaurant.get("name"));
        webSocketNotificationService.notifyOrderStatusChange(responseDTO);
        
        return responseDTO;
    }

    private void sendOrderEvent(Order order, String userEmail, String restaurantName) {
        try {
            OrderEvent event = new OrderEvent();
            event.setOrderId(order.getId());
            event.setUserId(order.getUserId());
            event.setUserEmail(userEmail);
            event.setStatus(order.getStatus().name());
            event.setTotalAmount(order.getTotalAmount());
            event.setRestaurantName(restaurantName);
            orderEventProducer.sendOrderEvent(event);
            log.info("Kafka event sent for order {} with status {}", order.getId(), order.getStatus());
        } catch (Exception e) {
            log.error("Failed to send Kafka event for order {}: {}", order.getId(), e.getMessage());
            // Don't fail the operation if Kafka is down
        }
    }

    private OrderResponseDTO mapToResponse(Order o, String restaurantName) {
        List<OrderResponseDTO.OrderItemResponse> items = o.getOrderItems() != null
            ? o.getOrderItems().stream().map(i -> {
                OrderResponseDTO.OrderItemResponse item = new OrderResponseDTO.OrderItemResponse();
                item.setMenuItemId(i.getMenuItemId());
                item.setMenuItemName(i.getMenuItemName());
                item.setQuantity(i.getQuantity());
                item.setPrice(i.getPrice());
                return item;
            }).toList() : List.of();
        OrderResponseDTO response = new OrderResponseDTO();
        response.setId(o.getId());
        response.setUserId(o.getUserId());
        response.setRestaurantId(o.getRestaurantId());
        response.setRestaurantName(restaurantName);
        response.setItems(items);
        response.setTotalAmount(o.getTotalAmount());
        response.setStatus(o.getStatus().name());
        response.setDeliveryAddress(o.getDeliveryAddress());
        response.setCreatedAt(o.getCreatedAt());
        response.setCancellationReason(o.getCancellationReason());
        return response;
    }
}