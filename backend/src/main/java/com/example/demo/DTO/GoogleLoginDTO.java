package com.example.demo.DTO;

import jakarta.validation.constraints.NotBlank;

public record GoogleLoginDTO(@NotBlank String credential) {}
