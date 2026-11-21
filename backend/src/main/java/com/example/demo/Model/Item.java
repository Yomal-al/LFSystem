package com.example.demo.Model;

import jakarta.persistence.*;

import java.util.Date;
import java.util.UUID;

@Entity
@Table(name = "item")
public  class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column
    Date date;

    @Column
    private String itemName;

    @Column
    private String itemDescription;

    @Column
    private Date itemLostDate;

    @Column
    private Date itemFoundDate;

    @Column
    @Enumerated(EnumType.STRING)
    private Status itemStatus;


    public enum Status {
        LOST,FOUND,DELETED
    }
}

