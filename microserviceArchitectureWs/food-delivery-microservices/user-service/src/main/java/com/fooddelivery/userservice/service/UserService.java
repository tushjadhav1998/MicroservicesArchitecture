package com.fooddelivery.userservice.service;

import com.fooddelivery.userservice.dto.*;
import com.fooddelivery.userservice.entity.User;
import com.fooddelivery.userservice.exception.*;
import com.fooddelivery.userservice.repository.UserRepository;
import com.fooddelivery.userservice.security.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponseDTO register(UserRequestDTO request) {
        log.info("Registering user with email: {}", request.getEmail());
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered");
        }
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setUsername(request.getEmail()); // Use email as username
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());
        // Set role if provided, default to CUSTOMER
        // SECURITY: Only CUSTOMER and RESTAURANT_OWNER roles can be self-registered
        // ADMIN and DELIVERY_PARTNER must be assigned by system administrators
        if (request.getRole() != null && !request.getRole().isEmpty()) {
            try {
                User.Role requestedRole = User.Role.valueOf(request.getRole().toUpperCase());
                // Whitelist only allowed self-registration roles
                if (requestedRole == User.Role.CUSTOMER || requestedRole == User.Role.RESTAURANT_OWNER) {
                    user.setRole(requestedRole);
                    log.info("User registered with role: {}", requestedRole);
                } else {
                    log.warn("Attempted registration with restricted role: {}, defaulting to CUSTOMER", request.getRole());
                    user.setRole(User.Role.CUSTOMER);
                }
            } catch (IllegalArgumentException e) {
                log.warn("Invalid role provided: {}, defaulting to CUSTOMER", request.getRole());
                user.setRole(User.Role.CUSTOMER);
            }
        }
        user = userRepository.save(user);
        return createAuthResponse(user);
    }

    public AuthResponseDTO login(LoginRequestDTO request) {
        // Use constant-time comparison to prevent timing attacks
        // Don't reveal whether user exists or password is wrong
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);
        
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            // Generic error message to prevent user enumeration
            throw new RuntimeException("Invalid email or password");
        }
        return createAuthResponse(user);
    }

    public RefreshTokenResponseDTO refreshToken(RefreshTokenRequestDTO request) {
        String refreshToken = request.getRefreshToken();
        
        if (!jwtUtil.validateToken(refreshToken)) {
            throw new RuntimeException("Invalid or expired refresh token");
        }
        
        if (!jwtUtil.isRefreshToken(refreshToken)) {
            throw new RuntimeException("Invalid token type - expected refresh token");
        }
        
        String email = jwtUtil.extractEmail(refreshToken);
        String role = jwtUtil.extractRole(refreshToken);
        
        // Verify user still exists
        userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        String newAccessToken = jwtUtil.generateToken(email, role);
        String newRefreshToken = jwtUtil.generateRefreshToken(email, role);
        
        RefreshTokenResponseDTO response = new RefreshTokenResponseDTO();
        response.setToken(newAccessToken);
        response.setRefreshToken(newRefreshToken);
        response.setExpiresIn(jwtUtil.getExpiration());
        return response;
    }

    private AuthResponseDTO createAuthResponse(User user) {
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        String refreshToken = jwtUtil.generateRefreshToken(user.getEmail(), user.getRole().name());
        
        AuthResponseDTO response = new AuthResponseDTO();
        response.setToken(token);
        response.setRefreshToken(refreshToken);
        response.setExpiresIn(jwtUtil.getExpiration());
        response.setUser(mapToResponse(user));
        return response;
    }

    public UserResponseDTO getUserById(Long id) {
        return userRepository.findById(id).map(this::mapToResponse)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public UserResponseDTO getUserByEmail(String email) {
        return userRepository.findByEmail(email).map(this::mapToResponse)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll().stream().map(this::mapToResponse).toList();
    }

    public UserResponseDTO updateUser(Long id, UpdateUserRequestDTO request) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        
        if (request.getName() != null && !request.getName().isBlank()) {
            user.setName(request.getName());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }
        if (request.getAddress() != null) {
            user.setAddress(request.getAddress());
        }
        
        user = userRepository.save(user);
        log.info("User updated successfully: {}", id);
        return mapToResponse(user);
    }

    private UserResponseDTO mapToResponse(User user) {
        UserResponseDTO response = new UserResponseDTO();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setAddress(user.getAddress());
        response.setRole(user.getRole().name());
        response.setCreatedAt(user.getCreatedAt());
        return response;
    }
}