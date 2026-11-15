package com.example.demo.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SIgnUpDTO(

        @NotBlank @Email @Size(min = 3, max = 50) String email,
        @NotBlank @Size(min = 8, max = 100) String password,
        String firstName,
        String lastName,
        String mobileNo,
        String address
) {

}
