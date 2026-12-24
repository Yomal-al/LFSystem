package com.example.demo.Repository;

import com.example.demo.Model.Item;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ItemRepository extends JpaRepository<Item, UUID> {
    // Locks the row, so two people can't answer at the same time
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Item> findWithLockById(UUID id);

    @EntityGraph(attributePaths = "foundUser")
    @Query("""
            select i from Item i
            where i.lostUser.email = :email
              and (i.itemStatus = :found
                   or (i.itemStatus = :returned and i.itemReturnedDate >= :since))
            order by i.itemFoundDate desc nulls last, i.itemFoundTime desc nulls last
            """)
    List<Item> findNoticesForOwner(
            @Param("email") String email,
            @Param("found") Item.Status found,
            @Param("returned") Item.Status returned,
            @Param("since") LocalDate since
    );

    @EntityGraph(attributePaths = {"lostUser", "foundUser"})
    List<Item> findByItemStatusOrderByItemReturnedDateDesc(Item.Status status);

    List<Item> findByLostUser_Email(String email);
    List<Item> findByFoundUser_Email(String email);
    List<Item> findByLostUser_EmailOrFoundUser_Email(
            String lostEmail,
            String foundEmail
    );

    List<Item> findByItemStatus(Item.Status status);
}