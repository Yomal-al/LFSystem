package com.example.demo.Model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;


@Entity
@Table(name = "user_info")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnore
    @OneToMany(mappedBy = "lostUser")
    private List<Item> lostItems = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "foundUser")
    private List<Item> foundItems = new ArrayList<>();

    @Column(name ="fname")
    private String firstname;

    @Column(name = "lname")
    private String lastname;

    @Column(name = "address")
    private String address;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String password;

    @Column(name = "mobile_no")
    private String mobileNo;

    @Column(name = "role")
    @Enumerated(EnumType.STRING)
    private Role role;

    @JsonIgnore
    @Column(name = "google_sub", unique = true)
    private String googleSub;


    public enum Role {
        ADMIN, USER;

    }
}