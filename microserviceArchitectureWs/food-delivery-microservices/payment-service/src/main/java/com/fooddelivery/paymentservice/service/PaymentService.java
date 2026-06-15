package com.fooddelivery.paymentservice.service;

import com.fooddelivery.paymentservice.dto.*;
import com.fooddelivery.paymentservice.entity.Payment;
import com.fooddelivery.paymentservice.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentService {
    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    public PaymentResponseDTO processPayment(PaymentRequestDTO request) {
        log.info("Processing payment for order: {}", request.getOrderId());
        Payment payment = new Payment();
        payment.setOrderId(request.getOrderId());
        payment.setUserId(request.getUserId());
        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(Payment.PaymentMethod.valueOf(request.getPaymentMethod()));
        payment.setTransactionId(UUID.randomUUID().toString());
        payment.setStatus(Payment.PaymentStatus.COMPLETED);
        payment = paymentRepository.save(payment);
        log.info("Payment completed: {}", payment.getTransactionId());
        return mapToResponse(payment);
    }

    public PaymentResponseDTO getPaymentById(Long id) {
        return paymentRepository.findById(id).map(this::mapToResponse)
            .orElseThrow(() -> new RuntimeException("Payment not found"));
    }

    public PaymentResponseDTO getPaymentByOrderId(Long orderId) {
        return paymentRepository.findByOrderId(orderId).map(this::mapToResponse)
            .orElseThrow(() -> new RuntimeException("Payment not found for order"));
    }

    public List<PaymentResponseDTO> getPaymentsByUserId(Long userId) {
        return paymentRepository.findByUserId(userId).stream().map(this::mapToResponse).toList();
    }

    private PaymentResponseDTO mapToResponse(Payment p) {
        PaymentResponseDTO response = new PaymentResponseDTO();
        response.setId(p.getId());
        response.setOrderId(p.getOrderId());
        response.setUserId(p.getUserId());
        response.setAmount(p.getAmount());
        response.setPaymentMethod(p.getPaymentMethod().name());
        response.setStatus(p.getStatus().name());
        response.setTransactionId(p.getTransactionId());
        response.setCreatedAt(p.getCreatedAt());
        return response;
    }
}