package com.example.demo.Model;

import jakarta.persistence.*;
import lombok.*;


@Entity
@Table(name = "user_info")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name ="username")
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(name = "mobile_no")
    private String mobileNo;

    @Column(name = "role")
    @Enumerated(EnumType.STRING)
    private Role role;


    public enum Role {
        ADMIN, USER;
    }
}