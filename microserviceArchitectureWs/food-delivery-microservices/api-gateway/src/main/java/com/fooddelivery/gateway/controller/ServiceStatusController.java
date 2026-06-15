package com.fooddelivery.gateway.controller;

import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/services")
public class ServiceStatusController {

    private final DiscoveryClient discoveryClient;

    public ServiceStatusController(DiscoveryClient discoveryClient) {
        this.discoveryClient = discoveryClient;
    }

    @GetMapping("/status")
    public Mono<Map<String, Object>> getServicesStatus() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("timestamp", LocalDateTime.now().toString());
        response.put("platform", "Food Delivery Microservices");
        
        List<String> services = discoveryClient.getServices();
        response.put("totalServices", services.size());
        
        List<Map<String, Object>> serviceDetails = new ArrayList<>();
        
        for (String serviceName : services) {
            List<ServiceInstance> instances = discoveryClient.getInstances(serviceName);
            
            for (ServiceInstance instance : instances) {
                Map<String, Object> serviceInfo = new LinkedHashMap<>();
                serviceInfo.put("serviceName", serviceName.toUpperCase());
                serviceInfo.put("instanceId", instance.getInstanceId());
                serviceInfo.put("host", instance.getHost());
                serviceInfo.put("port", instance.getPort());
                serviceInfo.put("uri", instance.getUri().toString());
                serviceInfo.put("status", "UP");
                serviceInfo.put("healthUrl", instance.getUri() + "/actuator/health");
                serviceDetails.add(serviceInfo);
            }
        }
        
        response.put("services", serviceDetails);
        
        // Summary
        Map<String, Integer> summary = new LinkedHashMap<>();
        summary.put("totalInstances", serviceDetails.size());
        summary.put("upInstances", serviceDetails.size());
        summary.put("downInstances", 0);
        response.put("summary", summary);
        
        return Mono.just(response);
    }

    @GetMapping("/health-summary")
    public Mono<Map<String, Object>> getHealthSummary() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("timestamp", LocalDateTime.now().toString());
        
        List<String> services = discoveryClient.getServices();
        
        Map<String, String> healthStatus = new LinkedHashMap<>();
        for (String serviceName : services) {
            List<ServiceInstance> instances = discoveryClient.getInstances(serviceName);
            if (!instances.isEmpty()) {
                healthStatus.put(serviceName.toUpperCase(), "UP (" + instances.size() + " instance(s))");
            }
        }
        
        response.put("services", healthStatus);
        response.put("totalRegistered", services.size());
        
        return Mono.just(response);
    }

    @GetMapping("/list")
    public Mono<List<String>> getServicesList() {
        return Mono.just(discoveryClient.getServices());
    }
}
