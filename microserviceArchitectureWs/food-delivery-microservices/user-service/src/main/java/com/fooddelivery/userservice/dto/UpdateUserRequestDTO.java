package com.fooddelivery.userservice.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateUserRequestDTO {

    @Size(min = 2, message = "Name must be at least 2 characters")
    private String name;

    @Pattern(regexp = "^$|[0-9]{10}$", message = "Phone must be 10 digits")
    private String phone;

    private String address;
}
