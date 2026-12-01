package com.example.demo.DTO;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public record FoundItemDTO(
        @NotNull UUID id,
        @NotNull @PastOrPresent LocalDate itemFoundDate,
        @NotNull UUID founderId
){

}
