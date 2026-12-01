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

    @Column
    private String itemDescription;

    @Column
    private LocalDate itemLostDate;

    @Column
    private LocalTime itemLostTime;

    @Column
    private LocalDate itemFoundDate;

    @Column
    private LocalTime itemFoundTime;

    @Column
    private LocalDate itemPublishedDate;

    @Column
    private LocalTime itemPublishTime;

    @Column
    @Enumerated(EnumType.STRING)
    private Status itemStatus;


    public enum Status {
        LOST,FOUND,DELETED
    }
}

