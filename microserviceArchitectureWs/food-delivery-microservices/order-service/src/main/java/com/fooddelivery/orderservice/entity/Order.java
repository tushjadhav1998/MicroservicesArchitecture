package com.fooddelivery.orderservice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "orders", indexes = {
    @Index(name = "idx_order_user_id", columnList = "userId"),
    @Index(name = "idx_order_restaurant_id", columnList = "restaurantId"),
    @Index(name = "idx_order_status", columnList = "status")
})
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // Note: @Version removed temporarily - add back after running DB migration
    // @Version
    // private Long version;
    
    // Note: idempotencyKey removed temporarily - add back after running DB migration  
    // @Column(unique = true)
    // private String idempotencyKey;
    
    @Column(nullable = false)
    private Long userId;
    @Column(nullable = false)
    private Long restaurantId;
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    private List<OrderItem> orderItems;
    @Column(nullable = false)
    private BigDecimal totalAmount;
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private OrderStatus status = OrderStatus.PENDING;
    private String deliveryAddress;
    
    // Note: cancellationReason removed temporarily - add back after running DB migration
    // private String cancellationReason;
    
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getRestaurantId() { return restaurantId; }
    public void setRestaurantId(Long restaurantId) { this.restaurantId = restaurantId; }
    public List<OrderItem> getOrderItems() { return orderItems; }
    public void setOrderItems(List<OrderItem> orderItems) { this.orderItems = orderItems; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }
    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    // Stub methods for commented-out fields (to avoid breaking existing code)
    public Long getVersion() { return 0L; }
    public void setVersion(Long version) { }
    public String getIdempotencyKey() { return null; }
    public void setIdempotencyKey(String idempotencyKey) { }
    public String getCancellationReason() { return null; }
    public void setCancellationReason(String cancellationReason) { }

    public enum OrderStatus {
        PENDING, CONFIRMED, PREPARING, OUT_FOR_DELIVERY, DELIVERED, CANCELLED;
        
        /**
         * Validates if a status transition is allowed.
         * @param from Current status
         * @param to Target status
         * @return true if transition is valid
         */
        public static boolean isValidTransition(OrderStatus from, OrderStatus to) {
            if (from == null || to == null) return false;
            if (from == to) return true; // Same status is always valid
            
            return switch (from) {
                case PENDING -> to == CONFIRMED || to == CANCELLED;
                case CONFIRMED -> to == PREPARING || to == CANCELLED;
                case PREPARING -> to == OUT_FOR_DELIVERY || to == CANCELLED;
                case OUT_FOR_DELIVERY -> to == DELIVERED || to == CANCELLED;
                case DELIVERED, CANCELLED -> false; // Terminal states
            };
        }
    }
}