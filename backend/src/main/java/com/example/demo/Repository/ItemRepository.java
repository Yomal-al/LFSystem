package com.example.demo.Repository;

import com.example.demo.Model.Item;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ItemRepository extends JpaRepository<Item, UUID> {
    List<Item> findByLostUser_Email(String email);
    List<Item> findByFoundUser_Email(String email);
    List<Item> findByLostUser_EmailOrFoundUser_Email(
            String lostEmail,
            String foundEmail
    );

    List<Item> findByItemStatus(Item.Status status);
}