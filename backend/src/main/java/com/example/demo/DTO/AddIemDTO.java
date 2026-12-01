package com.example.demo.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;


public record AddIemDTO(
        @NotBlank @Size(max = 100) String itemName,
        @NotBlank @Size(max = 100) String itemDescription,
        @NotNull @PastOrPresent LocalDate itemLostDate,
        @NotNull LocalTime itemLostTime
) {
}
