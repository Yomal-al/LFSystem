package com.example.demo.DTO;

import com.example.demo.Model.Item;
import com.example.demo.Model.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Builder;

import java.util.Date;
import java.util.UUID;

@Builder
public record ItemAddDTO (

        @NotBlank String itemName,
        @NotBlank String itemDescription,
        @NotBlank Date itemLostDate,
        String location,
        User user
){
}
