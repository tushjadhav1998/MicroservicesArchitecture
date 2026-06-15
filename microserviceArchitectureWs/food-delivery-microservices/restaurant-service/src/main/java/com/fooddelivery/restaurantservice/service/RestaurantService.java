package com.fooddelivery.restaurantservice.service;

import com.fooddelivery.restaurantservice.dto.*;
import com.fooddelivery.restaurantservice.entity.*;
import com.fooddelivery.restaurantservice.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class RestaurantService {
    private static final Logger log = LoggerFactory.getLogger(RestaurantService.class);
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;

    public RestaurantService(RestaurantRepository restaurantRepository, MenuItemRepository menuItemRepository) {
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
    }

    public RestaurantDTO createRestaurant(RestaurantDTO dto) {
        Restaurant r = new Restaurant();
        r.setOwnerId(dto.getOwnerId());
        r.setName(dto.getName());
        r.setDescription(dto.getDescription());
        r.setAddress(dto.getAddress());
        r.setPhone(dto.getPhone());
        r.setCuisine(dto.getCuisine());
        r.setImageUrl(dto.getImageUrl());
        log.info("Creating restaurant '{}' for owner ID: {}", dto.getName(), dto.getOwnerId());
        return mapToDTO(restaurantRepository.save(r));
    }

    public RestaurantDTO createRestaurantForOwner(Long ownerId, RestaurantDTO dto) {
        dto.setOwnerId(ownerId);
        return createRestaurant(dto);
    }

    public List<RestaurantDTO> getRestaurantsByOwner(Long ownerId) {
        log.info("Fetching restaurants for owner ID: {}", ownerId);
        return restaurantRepository.findByOwnerId(ownerId).stream().map(this::mapToDTO).toList();
    }

    public RestaurantDTO updateRestaurant(Long restaurantId, Long ownerId, RestaurantDTO dto) {
        Restaurant r = restaurantRepository.findById(restaurantId)
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        if (!r.getOwnerId().equals(ownerId)) {
            throw new RuntimeException("You don't have permission to update this restaurant");
        }
        r.setName(dto.getName());
        r.setDescription(dto.getDescription());
        r.setAddress(dto.getAddress());
        r.setPhone(dto.getPhone());
        r.setCuisine(dto.getCuisine());
        r.setImageUrl(dto.getImageUrl());
        if (dto.getIsOpen() != null) r.setIsOpen(dto.getIsOpen());
        log.info("Updated restaurant ID: {} by owner ID: {}", restaurantId, ownerId);
        return mapToDTO(restaurantRepository.save(r));
    }

    public void deleteRestaurant(Long restaurantId, Long ownerId) {
        Restaurant r = restaurantRepository.findById(restaurantId)
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        if (!r.getOwnerId().equals(ownerId)) {
            throw new RuntimeException("You don't have permission to delete this restaurant");
        }
        restaurantRepository.delete(r);
        log.info("Deleted restaurant ID: {} by owner ID: {}", restaurantId, ownerId);
    }

    public RestaurantDTO toggleRestaurantStatus(Long restaurantId, Long ownerId) {
        Restaurant r = restaurantRepository.findById(restaurantId)
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        if (!r.getOwnerId().equals(ownerId)) {
            throw new RuntimeException("You don't have permission to update this restaurant");
        }
        r.setIsOpen(!r.getIsOpen());
        log.info("Toggled restaurant ID: {} status to: {}", restaurantId, r.getIsOpen());
        return mapToDTO(restaurantRepository.save(r));
    }

    public MenuItemDTO addMenuItemForOwner(Long restaurantId, Long ownerId, MenuItemDTO dto) {
        Restaurant r = restaurantRepository.findById(restaurantId)
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        if (!r.getOwnerId().equals(ownerId)) {
            throw new RuntimeException("You don't have permission to add menu items to this restaurant");
        }
        return addMenuItem(restaurantId, dto);
    }

    public MenuItemDTO updateMenuItem(Long menuItemId, Long ownerId, MenuItemDTO dto) {
        MenuItem item = menuItemRepository.findById(menuItemId)
            .orElseThrow(() -> new RuntimeException("Menu item not found"));
        if (!item.getRestaurant().getOwnerId().equals(ownerId)) {
            throw new RuntimeException("You don't have permission to update this menu item");
        }
        item.setName(dto.getName());
        item.setDescription(dto.getDescription());
        item.setPrice(dto.getPrice());
        item.setCategory(dto.getCategory());
        item.setImageUrl(dto.getImageUrl());
        if (dto.getIsAvailable() != null) item.setIsAvailable(dto.getIsAvailable());
        return mapMenuItemToDTO(menuItemRepository.save(item));
    }

    public void deleteMenuItem(Long menuItemId, Long ownerId) {
        MenuItem item = menuItemRepository.findById(menuItemId)
            .orElseThrow(() -> new RuntimeException("Menu item not found"));
        if (!item.getRestaurant().getOwnerId().equals(ownerId)) {
            throw new RuntimeException("You don't have permission to delete this menu item");
        }
        menuItemRepository.delete(item);
    }

    public List<RestaurantDTO> getAllRestaurants() {
        return restaurantRepository.findAll().stream().map(this::mapToDTO).toList();
    }

    public RestaurantDTO getRestaurantById(Long id) {
        return restaurantRepository.findById(id).map(this::mapToDTO)
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
    }

    public MenuItemDTO addMenuItem(Long restaurantId, MenuItemDTO dto) {
        Restaurant r = restaurantRepository.findById(restaurantId).orElseThrow(() -> new RuntimeException("Restaurant not found"));
        MenuItem item = new MenuItem();
        item.setName(dto.getName());
        item.setDescription(dto.getDescription());
        item.setPrice(dto.getPrice());
        item.setCategory(dto.getCategory());
        item.setImageUrl(dto.getImageUrl());
        item.setRestaurant(r);
        return mapMenuItemToDTO(menuItemRepository.save(item));
    }

    public List<MenuItemDTO> getMenuItems(Long restaurantId) {
        return menuItemRepository.findByRestaurantId(restaurantId).stream().map(this::mapMenuItemToDTO).toList();
    }

    public MenuItemDTO getMenuItemById(Long id) {
        return menuItemRepository.findById(id).map(this::mapMenuItemToDTO).orElseThrow(() -> new RuntimeException("Menu item not found"));
    }

    private RestaurantDTO mapToDTO(Restaurant r) {
        RestaurantDTO dto = new RestaurantDTO();
        dto.setId(r.getId());
        dto.setOwnerId(r.getOwnerId());
        dto.setName(r.getName());
        dto.setDescription(r.getDescription());
        dto.setAddress(r.getAddress());
        dto.setPhone(r.getPhone());
        dto.setCuisine(r.getCuisine());
        dto.setRating(r.getRating());
        dto.setIsOpen(r.getIsOpen());
        dto.setImageUrl(r.getImageUrl());
        return dto;
    }

    private MenuItemDTO mapMenuItemToDTO(MenuItem m) {
        MenuItemDTO dto = new MenuItemDTO();
        dto.setId(m.getId());
        dto.setName(m.getName());
        dto.setDescription(m.getDescription());
        dto.setPrice(m.getPrice());
        dto.setCategory(m.getCategory());
        dto.setIsAvailable(m.getIsAvailable());
        dto.setImageUrl(m.getImageUrl());
        dto.setRestaurantId(m.getRestaurant().getId());
        return dto;
    }
}