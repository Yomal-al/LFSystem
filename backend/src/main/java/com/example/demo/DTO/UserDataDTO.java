package com.example.demo.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserDataDTO(
        @NotBlank @Email @Size(min = 3, max = 50) String email,
        String firstName,
        String lastName,
        String mobileNo,
        String address,
        String name) {
}
