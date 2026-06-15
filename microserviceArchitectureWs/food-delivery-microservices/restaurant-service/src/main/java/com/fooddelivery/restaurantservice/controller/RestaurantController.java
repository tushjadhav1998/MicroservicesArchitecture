package com.fooddelivery.restaurantservice.controller;

import com.fooddelivery.restaurantservice.dto.*;
import com.fooddelivery.restaurantservice.service.RestaurantService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/restaurants")
public class RestaurantController {
    private static final Logger log = LoggerFactory.getLogger(RestaurantController.class);
    private final RestaurantService restaurantService;

    public RestaurantController(RestaurantService restaurantService) {
        this.restaurantService = restaurantService;
    }

    // ============================================================
    // PUBLIC ENDPOINTS (For Customers)
    // ============================================================

    @GetMapping
    public ResponseEntity<List<RestaurantDTO>> getAllRestaurants() {
        return ResponseEntity.ok(restaurantService.getAllRestaurants());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RestaurantDTO> getRestaurant(@PathVariable Long id) {
        return ResponseEntity.ok(restaurantService.getRestaurantById(id));
    }

    @GetMapping("/{restaurantId}/menu")
    public ResponseEntity<List<MenuItemDTO>> getMenuItems(@PathVariable Long restaurantId) {
        return ResponseEntity.ok(restaurantService.getMenuItems(restaurantId));
    }

    @GetMapping("/menu/{id}")
    public ResponseEntity<MenuItemDTO> getMenuItem(@PathVariable Long id) {
        return ResponseEntity.ok(restaurantService.getMenuItemById(id));
    }

    // ============================================================
    // OWNER ENDPOINTS (For Restaurant Owners)
    // ============================================================

    @PostMapping("/owner/{ownerId}")
    public ResponseEntity<RestaurantDTO> createRestaurantForOwner(
            @PathVariable Long ownerId,
            @RequestBody RestaurantDTO dto) {
        log.info("=== CREATE RESTAURANT FOR OWNER {} ===", ownerId);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(restaurantService.createRestaurantForOwner(ownerId, dto));
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<RestaurantDTO>> getRestaurantsByOwner(@PathVariable Long ownerId) {
        log.info("=== GET RESTAURANTS FOR OWNER {} ===", ownerId);
        return ResponseEntity.ok(restaurantService.getRestaurantsByOwner(ownerId));
    }

    @PutMapping("/{restaurantId}/owner/{ownerId}")
    public ResponseEntity<RestaurantDTO> updateRestaurant(
            @PathVariable Long restaurantId,
            @PathVariable Long ownerId,
            @RequestBody RestaurantDTO dto) {
        log.info("=== UPDATE RESTAURANT {} BY OWNER {} ===", restaurantId, ownerId);
        return ResponseEntity.ok(restaurantService.updateRestaurant(restaurantId, ownerId, dto));
    }

    @DeleteMapping("/{restaurantId}/owner/{ownerId}")
    public ResponseEntity<Void> deleteRestaurant(
            @PathVariable Long restaurantId,
            @PathVariable Long ownerId) {
        log.info("=== DELETE RESTAURANT {} BY OWNER {} ===", restaurantId, ownerId);
        restaurantService.deleteRestaurant(restaurantId, ownerId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{restaurantId}/owner/{ownerId}/toggle-status")
    public ResponseEntity<RestaurantDTO> toggleRestaurantStatus(
            @PathVariable Long restaurantId,
            @PathVariable Long ownerId) {
        log.info("=== TOGGLE STATUS FOR RESTAURANT {} BY OWNER {} ===", restaurantId, ownerId);
        return ResponseEntity.ok(restaurantService.toggleRestaurantStatus(restaurantId, ownerId));
    }

    @PostMapping("/{restaurantId}/owner/{ownerId}/menu")
    public ResponseEntity<MenuItemDTO> addMenuItemForOwner(
            @PathVariable Long restaurantId,
            @PathVariable Long ownerId,
            @RequestBody MenuItemDTO dto) {
        log.info("=== ADD MENU ITEM TO RESTAURANT {} BY OWNER {} ===", restaurantId, ownerId);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(restaurantService.addMenuItemForOwner(restaurantId, ownerId, dto));
    }

    @PutMapping("/menu/{menuItemId}/owner/{ownerId}")
    public ResponseEntity<MenuItemDTO> updateMenuItem(
            @PathVariable Long menuItemId,
            @PathVariable Long ownerId,
            @RequestBody MenuItemDTO dto) {
        log.info("=== UPDATE MENU ITEM {} BY OWNER {} ===", menuItemId, ownerId);
        return ResponseEntity.ok(restaurantService.updateMenuItem(menuItemId, ownerId, dto));
    }

    @DeleteMapping("/menu/{menuItemId}/owner/{ownerId}")
    public ResponseEntity<Void> deleteMenuItem(
            @PathVariable Long menuItemId,
            @PathVariable Long ownerId) {
        log.info("=== DELETE MENU ITEM {} BY OWNER {} ===", menuItemId, ownerId);
        restaurantService.deleteMenuItem(menuItemId, ownerId);
        return ResponseEntity.noContent().build();
    }

    // ============================================================
    // LEGACY ENDPOINTS (Keep for backwards compatibility)
    // ============================================================

    @PostMapping
    public ResponseEntity<RestaurantDTO> createRestaurant(@RequestBody RestaurantDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(restaurantService.createRestaurant(dto));
    }

    @PostMapping("/{restaurantId}/menu")
    public ResponseEntity<MenuItemDTO> addMenuItem(@PathVariable Long restaurantId, @RequestBody MenuItemDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(restaurantService.addMenuItem(restaurantId, dto));
    }
}