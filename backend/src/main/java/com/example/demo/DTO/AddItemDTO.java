package com.example.demo.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

public record AddItemDTO(
        @NotBlank @Size(max = 100) String itemName,
        @NotBlank @Size(max = 1000) String itemDescription,
        @Size(max = 100) String itemReward,
        @NotNull @PastOrPresent
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate itemLostDate
) {
}