package com.example.demo.Controller;

import com.example.demo.Model.Item;
import com.example.demo.Repository.ItemRepository;
import com.example.demo.Service.ItemService;
import jakarta.validation.constraints.Email;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/items")
public class ItemController {

    private  final ItemService itemService;


    @GetMapping("/lostitems")
    public ResponseEntity<List<Item>> getLostItems() {

        return ResponseEntity.ok(itemService.getLostItem());

    }

    @GetMapping()
    public ResponseEntity<List<Item>> getItemForUser(@RequestParam @Email String email) {

        return ResponseEntity.ok(itemService.getItemsByUser(email));

    }

    @PostMapping()
    public ResponseEntity<Item> addItem(){

        return ResponseEntity.ok().build();
    }

}
