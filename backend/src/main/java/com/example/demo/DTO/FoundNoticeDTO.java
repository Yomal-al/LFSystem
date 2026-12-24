package com.example.demo.DTO;

import com.example.demo.Model.Item;
import com.example.demo.Model.User;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record FoundNoticeDTO(
        UUID id,
        String itemName,
        String imageUrl,
        LocalDate itemLostDate,
        String itemReward,
        LocalDate itemFoundDate,
        LocalTime itemFoundTime,
        String itemFoundPlace,
        String itemFoundNote,
        String foundImageUrl,
        String finderName,
        boolean confirmed,
        String finderPhone
) {
    public static FoundNoticeDTO from(Item item) {
        User finder = item.getFoundUser();
        boolean confirmed = item.getItemStatus() == Item.Status.RETURNED;

        return new FoundNoticeDTO(
                item.getId(),
                item.getItemName(),
                item.getImageUrl(),
                item.getItemLostDate(),
                item.getItemReward(),
                item.getItemFoundDate(),
                item.getItemFoundTime(),
                item.getItemFoundPlace(),
                item.getItemFoundNote(),
                item.getFoundImageUrl(),
                finder == null ? null : finder.getFirstname(),
                confirmed,
                confirmed ? item.getFinderPhone() : null // hidden until confirmed
        );
    }
}