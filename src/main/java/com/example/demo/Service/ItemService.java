package com.example.demo.Service;

import com.example.demo.DTO.ItemAddDTO;
import com.example.demo.Model.Item;
import com.example.demo.Model.User;
import com.example.demo.Repository.ItemRepository;
import com.example.demo.Repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;


    public Item addItem(@Valid @RequestBody ItemAddDTO dto ,Authentication authentication) {


        UUID userId = (UUID) authentication.getPrincipal();

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));



        Item item = Item.builder()
                .itemDescription(dto.itemDescription())
                .itemName(dto.itemName())
                .itemLostDate(dto.itemLostDate())
                .itemStatus(Item.Status.LOST)
                .user(user)
                .location(dto.location())
                .build();

        itemRepository.save(item);

    }
}
