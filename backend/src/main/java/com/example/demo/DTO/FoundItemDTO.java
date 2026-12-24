package com.example.demo.DTO;

import jakarta.validation.constraints.*;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record FoundItemDTO(
        @NotNull UUID id,
        @NotNull @PastOrPresent
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate itemFoundDate,
        @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime itemFoundTime,
        @NotBlank @Size(max = 150) String itemFoundPlace,
        @Size(max = 1000) String itemFoundNote,
        @NotBlank
        @Pattern(regexp = "(?=(?:\\D*\\d){7})[0-9 +()-]{7,20}", message = "Phone number is not valid")
        String finderPhone
) {
}