package com.example.demo.Service;


import com.example.demo.DTO.AddItemDTO;
import com.example.demo.DTO.FoundItemDTO;
import com.example.demo.DTO.FoundNoticeDTO;
import com.example.demo.DTO.ReturnedItemDTO;
import com.example.demo.Exceptions.ResourceNotFoundException;
import com.example.demo.Model.Item;
import com.example.demo.Model.User;
import com.example.demo.Repository.ItemRepository;
import com.example.demo.Repository.UserRepository;
import jakarta.validation.constraints.Email;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;


@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final ImageService imageService;
    private final TransactionTemplate transactionTemplate;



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

    public Item addLostItem(AddItemDTO dto, MultipartFile image, String email) {

        ImageService.UploadedImage photo = imageService.upload(image);

        try {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));

            Item item = Item.builder()
                    .itemStatus(Item.Status.LOST)
                    .itemName(dto.itemName().trim())
                    .itemDescription(dto.itemDescription().trim())
                    .itemReward(trimToNull(dto.itemReward()))
                    .itemLostDate(dto.itemLostDate())
                    .imageUrl(photo.url())
                    .imagePublicId(photo.publicId())
                    .lostUser(user)
                    .itemPublishedDate(LocalDate.now())
                    .itemPublishTime(LocalTime.now())
                    .build();

            return itemRepository.save(item);
        } catch (RuntimeException ex) {
            imageService.delete(photo.publicId()); // don't leave an unused photo
            throw ex;
        }
    }

    public Item addFoundItem(FoundItemDTO dto, MultipartFile image, String email) {

        ImageService.UploadedImage photo = imageService.upload(image);

        try {
            return transactionTemplate.execute(tx -> {
                User finder = userRepository.findByEmail(email)
                        .orElseThrow(() -> new ResourceNotFoundException("User not found"));

                Item item = itemRepository.findWithLockById(dto.id())
                        .orElseThrow(() -> new ResourceNotFoundException("Item not found"));

                if (isOwner(item, email)) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN, "You cannot report your own item as found");
                }
                if (item.getItemStatus() != Item.Status.LOST || item.getLostUser() == null) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Somebody has already reported this item");
                }

                item.setItemStatus(Item.Status.FOUND);
                item.setFoundUser(finder);
                item.setFinderPhone(dto.finderPhone().trim());
                item.setItemFoundDate(dto.itemFoundDate());
                item.setItemFoundTime(dto.itemFoundTime());
                item.setItemFoundPlace(dto.itemFoundPlace().trim());
                item.setItemFoundNote(trimToNull(dto.itemFoundNote()));
                item.setFoundImageUrl(photo.url());
                item.setFoundImagePublicId(photo.publicId());

                return itemRepository.save(item);
            });
        } catch (RuntimeException ex) {
            imageService.delete(photo.publicId());
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public List<FoundNoticeDTO> getMyFoundItems(String email) {
        return itemRepository.findNoticesForOwner(
                        email,
                        Item.Status.FOUND,
                        Item.Status.RETURNED,
                        LocalDate.now().minusDays(30))
                .stream()
                .map(FoundNoticeDTO::from)
                .toList();
    }

    @Transactional
    public FoundNoticeDTO confirmFound(UUID id, String email) {
        Item item = lockFoundItemOfOwner(id, email);

        item.setItemStatus(Item.Status.RETURNED);
        item.setItemReturnedDate(LocalDate.now());

        return FoundNoticeDTO.from(itemRepository.save(item));
    }

    public void rejectFound(UUID id, String email) {
        String photoId = transactionTemplate.execute(tx -> {
            Item item = lockFoundItemOfOwner(id, email);
            String oldPhotoId = item.getFoundImagePublicId();

            item.setItemStatus(Item.Status.LOST);
            item.setFoundUser(null);
            item.setFinderPhone(null);
            item.setItemFoundDate(null);
            item.setItemFoundTime(null);
            item.setItemFoundPlace(null);
            item.setItemFoundNote(null);
            item.setFoundImageUrl(null);
            item.setFoundImagePublicId(null);
            itemRepository.save(item);

            return oldPhotoId;
        });

        if (photoId != null) {
            imageService.delete(photoId);
        }
    }

    @Transactional(readOnly = true)
    public List<ReturnedItemDTO> getReturnedItems() {
        return itemRepository.findByItemStatusOrderByItemReturnedDateDesc(Item.Status.RETURNED)
                .stream()
                .map(ReturnedItemDTO::from)
                .toList();
    }

    private Item lockFoundItemOfOwner(UUID id, String email) {
        Item item = itemRepository.findWithLockById(id)
                .filter(found -> isOwner(found, email))
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));

        if (item.getItemStatus() != Item.Status.FOUND) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This item is not waiting for your answer");
        }
        return item;
    }

    private static boolean isOwner(Item item, String email) {
        return item.getLostUser() != null && item.getLostUser().getEmail().equals(email);
    }

    private static String trimToNull(String text) {
        return text == null || text.isBlank() ? null : text.trim();
    }


}
