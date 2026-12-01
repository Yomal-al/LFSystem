package com.example.demo.DTO;

import com.example.demo.Model.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public record FoundItemDTO(
        @NotBlank @Size(max = 100) String itemName,
        @NotNull UUID id,
        @NotNull @PastOrPresent LocalDate itemFoundDate,
        @NotBlank User founderId
){

}
