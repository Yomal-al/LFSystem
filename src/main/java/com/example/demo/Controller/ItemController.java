package com.example.demo.Controller;

import com.example.demo.DTO.ItemAddDTO;
import com.example.demo.Model.Item;
import com.example.demo.Repository.ItemRepository;
import com.example.demo.Service.ItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/items")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ItemController {

    public final ItemService itemService;

    @PostMapping(path = "/additem")
    public ResponseEntity<String> save(@Valid @RequestBody ItemAddDTO dto ){

        itemService.addItem(dto,);

        return ResponseEntity.status(HttpStatus.CREATED).body("Item saved successfully");
    }




}
