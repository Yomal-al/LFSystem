package com.example.demo.Model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.sql.Time;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Date;
import java.util.UUID;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "item")
public  class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lost_user_id")
    private User lostUser;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "found_user_id")
    private User foundUser;

    @Column(length = 100)
    private String itemName;

    @Column(length = 1000)
    private String itemDescription;

    @Column(length = 500)
    private String imageUrl;

    @JsonIgnore
    @Column
    private String imagePublicId;

    @Column
    private LocalDate itemLostDate;

    @Column
    private LocalTime itemLostTime;

    @Column
    private LocalDate itemFoundDate;

    @Column
    private LocalTime itemFoundTime;

    @Column(length = 150)
    private String itemFoundPlace;

    @Column(length = 1000)
    private String itemFoundNote;

    @Column(length = 500)
    private String foundImageUrl;

    @JsonIgnore
    @Column
    private String foundImagePublicId;


    @Column
    private LocalDate itemPublishedDate;

    @Column
    private LocalTime itemPublishTime;

    @Column(length = 100)
    private String itemReward;

    @JsonIgnore // shown only to the owner, after confirming
    @Column(length = 20)
    private String finderPhone;

    @Column
    private LocalDate itemReturnedDate;

    @Column
    @Enumerated(EnumType.STRING)
    private Status itemStatus;

    public enum Status {
        LOST,FOUND,RETURNED,DELETED
    }
}

