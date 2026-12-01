package com.example.demo.Service;


import com.example.demo.DTO.AddItemDTO;
import com.example.demo.DTO.FoundItemDTO;
import com.example.demo.Exceptions.ResourceNotFoundException;
import com.example.demo.Model.Item;
import com.example.demo.Model.User;
import com.example.demo.Repository.ItemRepository;
import com.example.demo.Repository.UserRepository;
import jakarta.validation.constraints.Email;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;


    @Transactional
    public List<Item> getItems() {
        return itemRepository.findAll();
    }


    @Transactional
    public List<Item> getLostItems(){
        return itemRepository.findByItemStatus(Item.Status.LOST);
    }

    @Transactional
    public List<Item> getItemsByUser(@Email String email) {

        boolean exists= userRepository.existsByEmail(email);

        if(!exists){
            throw new ResourceNotFoundException(
                    "No Lost items found for user: " + email
            );
        }

        return itemRepository.findByLostUser_Email(email);


    }

    @Transactional
    public Item addLostItem(AddItemDTO dto){

        User user = userRepository.findById(dto.lostUser())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));


        Item item =Item.builder()
                .itemStatus(Item.Status.LOST)
                .itemDescription(dto.itemDescription())
                .itemLostDate(dto.itemLostDate())
                .itemLostTime(LocalTime.now())
                .lostUser(user)
                .itemPublishedDate(LocalDate.now())
                .itemPublishTime(LocalTime.now())
                .build();

        itemRepository.save(item);

        return  item;
    }

    @Transactional
    public Item addFoundItem(FoundItemDTO dto){

        Item item = itemRepository.findById(dto.id())
                .orElseThrow(() -> new ResourceNotFoundException("No item found for id " + dto.id()));


        User founder = userRepository.findById(dto.founderId())
                .orElseThrow(() -> new ResourceNotFoundException("No user found for id " + dto.founderId()));

        item.setItemFoundDate(dto.itemFoundDate());
        item.setItemFoundTime(LocalTime.now());
        item.setFoundUser(founder);
        item.setItemStatus(Item.Status.FOUND);

        itemRepository.save(item);

        return item;
    }



}
