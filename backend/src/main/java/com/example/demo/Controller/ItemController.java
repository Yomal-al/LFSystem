package com.example.demo.Controller;

import com.example.demo.Model.Item;
import com.example.demo.Repository.ItemRepository;
import com.example.demo.Service.ItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/items")
public class ItemController {

    private  final ItemService itemService;

    @GetMapping
    public ResponseEntity<List<Item>> getLostItems() {

        return ResponseEntity.ok(itemService.getItems());

    }
}
