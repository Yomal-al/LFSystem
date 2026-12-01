package com.example.demo.Controller;

import com.example.demo.DTO.AddIemDTO;
import com.example.demo.DTO.FoundItemDTO;
import com.example.demo.Model.Item;
import com.example.demo.Service.ItemService;
import com.example.demo.Service.JWTService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/items")
public class ItemController {

    private  final ItemService itemService;
    private  final JWTService jwtService;


    @GetMapping("/lostitems")
    public ResponseEntity<List<Item>> getLostItems() {

        return ResponseEntity.ok(itemService.getLostItems());

    }

    @GetMapping()
    public ResponseEntity<List<Item>> getItemForUser(@RequestParam @Email String email) {

        return ResponseEntity.ok(itemService.getItemsByUser(email));

    }

    @PostMapping("/add_lost_item")
    public ResponseEntity<Item> addLostItem(@Valid @RequestBody AddIemDTO dto){ //valid and request body into json through jackson

        Item item = itemService.addLostItem(dto);

        return ResponseEntity
                .created(URI.create("/api/lost_items/" + item.getId()))
                .body(item);
    }

    @PostMapping("/add_found_item")
    public ResponseEntity<Item> addFoundItem(@Valid @RequestBody FoundItemDTO dto){

        Item item = itemService.addFoundItem(dto);

        return ResponseEntity
                .created(URI.create("/api/found_items/" + item.getId()))
                .body(item);
    }

}
