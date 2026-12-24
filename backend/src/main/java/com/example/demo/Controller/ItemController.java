package com.example.demo.Controller;

import com.example.demo.DTO.AddItemDTO;
import com.example.demo.DTO.FoundItemDTO;
import com.example.demo.DTO.FoundNoticeDTO;
import com.example.demo.DTO.ReturnedItemDTO;
import com.example.demo.Model.Item;
import com.example.demo.Service.ItemService;
import com.example.demo.Service.JWTService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URI;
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

        return ResponseEntity.ok(itemService.getLostItems());

    }

    @PostMapping(value = "/add_lost_item", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Item> addLostItem(
            @Valid @ModelAttribute AddItemDTO dto,
            @RequestParam("image") MultipartFile image,
            Authentication authentication) {

        Item item = itemService.addLostItem(dto, image, authentication.getName());

        return ResponseEntity
                .created(URI.create("/api/items/" + item.getId()))
                .body(item);
    }

    @GetMapping()
    public ResponseEntity<List<Item>> getItemForUser(Authentication authentication) {
        return ResponseEntity.ok(itemService.getItemsByUser(authentication.getName()));
    }

    @PostMapping(value = "/add_found_item", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Item> addFoundItem(
            @Valid @ModelAttribute FoundItemDTO dto,
            @RequestParam("image") MultipartFile image,
            Authentication authentication) {

        Item item = itemService.addFoundItem(dto, image, authentication.getName());

        return ResponseEntity
                .created(URI.create("/api/items/" + item.getId()))
                .body(item);
    }

    @GetMapping("/my_found_items")
    public ResponseEntity<List<FoundNoticeDTO>> getMyFoundItems(Authentication authentication) {
        return ResponseEntity.ok(itemService.getMyFoundItems(authentication.getName()));
    }

    @PostMapping("/{id}/confirm_found")
    public ResponseEntity<FoundNoticeDTO> confirmFound(
            @PathVariable("id") UUID id, Authentication authentication) {
        return ResponseEntity.ok(itemService.confirmFound(id, authentication.getName()));
    }

    @PostMapping("/{id}/reject_found")
    public ResponseEntity<Void> rejectFound(
            @PathVariable("id") UUID id, Authentication authentication) {
        itemService.rejectFound(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/returneditems")
    public ResponseEntity<List<ReturnedItemDTO>> getReturnedItems() {
        return ResponseEntity.ok(itemService.getReturnedItems());
    }

}
