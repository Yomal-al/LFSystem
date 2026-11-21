package com.example.demo.Repository;

import com.example.demo.Model.Item;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ItemRepository extends JpaRepository<Item, UUID> {


    List<Item> findByItemStatus(Item.Status status);

    List<Item> findByUser_Email(String email);

}
