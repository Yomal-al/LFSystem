
package com.example.demo.DTO;

import com.example.demo.Model.Item;
import com.example.demo.Model.User;

import java.time.LocalDate;
import java.util.UUID;

public record ReturnedItemDTO(
        UUID id,
        String itemName,
        String itemDescription,
        String imageUrl,
        LocalDate itemLostDate,
        Item.Status itemStatus,
        LocalDate returnedAt,
        String ownerName,
        String finderName,
        boolean canComment
) {
    public static ReturnedItemDTO from(Item item) {
        User owner = item.getLostUser();
        User finder = item.getFoundUser();

        return new ReturnedItemDTO(
                item.getId(),
                item.getItemName(),
                item.getItemDescription(),
                item.getImageUrl(),
                item.getItemLostDate(),
                item.getItemStatus(),
                item.getItemReturnedDate(),
                owner == null ? null : owner.getFirstname(),
                finder == null ? null : finder.getFirstname(),
                false
        );
    }
}