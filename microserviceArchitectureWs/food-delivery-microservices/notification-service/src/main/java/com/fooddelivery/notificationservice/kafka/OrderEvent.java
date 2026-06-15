package com.fooddelivery.notificationservice.kafka;

import java.math.BigDecimal;

public class OrderEvent {
    private Long orderId;
    private Long userId;
    private String userEmail;
    private String status;
    private BigDecimal totalAmount;
    private String restaurantName;

    public OrderEvent() {
    }

    public OrderEvent(Long orderId, Long userId, String userEmail, String status, BigDecimal totalAmount, String restaurantName) {
        this.orderId = orderId;
        this.userId = userId;
        this.userEmail = userEmail;
        this.status = status;
        this.totalAmount = totalAmount;
        this.restaurantName = restaurantName;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getRestaurantName() {
        return restaurantName;
    }

    public void setRestaurantName(String restaurantName) {
        this.restaurantName = restaurantName;
    }

    @Override
    public String toString() {
        return "OrderEvent{" +
                "orderId=" + orderId +
                ", userId=" + userId +
                ", userEmail='" + userEmail + '\'' +
                ", status='" + status + '\'' +
                ", totalAmount=" + totalAmount +
                ", restaurantName='" + restaurantName + '\'' +
                '}';
    }
}
