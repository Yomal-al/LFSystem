package com.example.demo.Model;

import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;

import java.util.Date;
import java.util.UUID;

@Entity
@Table(name = "item")
@RequiredArgsConstructor
@Getter
@Setter
@Builder
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column
    private String itemName;

    @Column
    private String itemDescription;

    @Column
    private String location;

    @Column
    private Date itemLostDate;

    @Column
    private Date itemFoundDate;

    @Column
    @Enumerated(EnumType.STRING)
    private Status itemStatus;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public enum Status {
        LOST,FOUND,DELETED
    }
}

