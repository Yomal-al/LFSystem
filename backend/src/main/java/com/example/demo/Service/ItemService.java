package com.example.demo.Service;


import com.example.demo.Exceptions.GlobalExceptionHandler;
import com.example.demo.Exceptions.ResourceNotFoundException;
import com.example.demo.Model.Item;
import com.example.demo.Repository.ItemRepository;
import com.example.demo.Repository.UserRepository;
import jakarta.validation.constraints.Email;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;

    public List<Item> getItems() {
        return itemRepository.findAll();
    }

    public List<Item> getLostItem(){
        return itemRepository.findByItemStatus(Item.Status.LOST);
    }

    public List<Item> getItemsByUser(@Email String email) {

        boolean exists= userRepository.existsByEmail(email);

        if(!exists){
            throw new ResourceNotFoundException(
                    "No items found for user: " + email
            );
        }

        return itemRepository.findByUser_Email(email);


    }



}
