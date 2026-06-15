package com.fooddelivery.gateway.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.web.reactive.error.ErrorWebExceptionHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;

@Configuration
public class GlobalErrorConfig {

    private static final Logger log = LoggerFactory.getLogger(GlobalErrorConfig.class);

    @Bean
    @Order(-2)
    public ErrorWebExceptionHandler globalErrorWebExceptionHandler() {
        return (ServerWebExchange exchange, Throwable ex) -> {
            log.error("Gateway Error: Path={}, Method={}, Error={}", 
                exchange.getRequest().getPath(),
                exchange.getRequest().getMethod(),
                ex.getMessage(), ex);

            HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
            String message = "An error occurred while processing your request";

            // Check for specific error types
            String exMessage = ex.getMessage() != null ? ex.getMessage().toLowerCase() : "";
            String exClass = ex.getClass().getName().toLowerCase();

            if (exMessage.contains("connection refused") || exMessage.contains("connection reset")) {
                status = HttpStatus.SERVICE_UNAVAILABLE;
                message = "Service is currently unavailable. Please try again later.";
            } else if (exClass.contains("servicenotfound") || exMessage.contains("unable to find instance")) {
                status = HttpStatus.SERVICE_UNAVAILABLE;
                message = "Required service is not available. Please try again later.";
            } else if (exClass.contains("timeout") || exMessage.contains("timeout")) {
                status = HttpStatus.GATEWAY_TIMEOUT;
                message = "Service request timed out. Please try again.";
            } else if (ex.getCause() != null) {
                message = ex.getCause().getMessage();
            }

            exchange.getResponse().setStatusCode(status);
            exchange.getResponse().getHeaders().setContentType(MediaType.APPLICATION_JSON);

            String errorJson = String.format(
                "{\"timestamp\":\"%s\",\"status\":%d,\"error\":\"%s\",\"message\":\"%s\",\"path\":\"%s\"}",
                LocalDateTime.now().toString(),
                status.value(),
                status.getReasonPhrase(),
                message.replace("\"", "'"),
                exchange.getRequest().getPath().value()
            );

            DataBuffer buffer = exchange.getResponse().bufferFactory()
                .wrap(errorJson.getBytes(StandardCharsets.UTF_8));
            return exchange.getResponse().writeWith(Mono.just(buffer));
        };
    }
}
