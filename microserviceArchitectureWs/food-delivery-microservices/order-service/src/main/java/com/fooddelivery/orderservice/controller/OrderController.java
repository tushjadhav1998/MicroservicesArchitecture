package com.fooddelivery.orderservice.controller;

import com.fooddelivery.orderservice.dto.*;
import com.fooddelivery.orderservice.security.JwtUtil;
import com.fooddelivery.orderservice.service.OrderService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    
    private static final Logger log = LoggerFactory.getLogger(OrderController.class);
    private final OrderService orderService;
    private final JwtUtil jwtUtil;

    public OrderController(OrderService orderService, JwtUtil jwtUtil) {
        this.orderService = orderService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping
    public ResponseEntity<OrderResponseDTO> createOrder(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody OrderRequestDTO request) {
        
        log.info("=== ORDER CONTROLLER: Received create order request ===");
        
        // Extract email from JWT token
        String token = authHeader.replace("Bearer ", "");
        String userEmail = jwtUtil.extractEmail(token);
        log.info("User email from token: {}", userEmail);
        
        log.info("Request body: restaurantId={}, items={}, address={}", 
            request.getRestaurantId(), 
            request.getItems() != null ? request.getItems().size() : "null",
            request.getDeliveryAddress());
        
        if (request.getItems() != null) {
            request.getItems().forEach(item -> 
                log.info("  Item: menuItemId={}, quantity={}", item.getMenuItemId(), item.getQuantity())
            );
        }
        
        // Pass email to service - it will resolve the userId
        OrderResponseDTO response = orderService.createOrder(userEmail, request);
        log.info("Order created successfully with id: {}", response.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponseDTO> getOrder(@PathVariable Long id) {
        log.info("Getting order with id: {}", id);
        return ResponseEntity.ok(orderService.getOrderById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OrderResponseDTO>> getUserOrders(@PathVariable Long userId) {
        log.info("Getting orders for user: {}", userId);
        return ResponseEntity.ok(orderService.getOrdersByUserId(userId));
    }

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<OrderResponseDTO>> getRestaurantOrders(@PathVariable Long restaurantId) {
        log.info("Getting orders for restaurant: {}", restaurantId);
        return ResponseEntity.ok(orderService.getOrdersByRestaurantId(restaurantId));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderResponseDTO>> getMyOrders(
            @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.replace("Bearer ", "");
        String userEmail = jwtUtil.extractEmail(token);
        log.info("Getting orders for user email: {}", userEmail);
        return ResponseEntity.ok(orderService.getOrdersByUserEmail(userEmail));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderResponseDTO> updateStatus(@PathVariable Long id, @RequestParam String status) {
        log.info("Updating order {} status to: {}", id, status);
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }
}