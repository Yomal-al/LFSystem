package com.example.demo.Controller;


import com.example.demo.DTO.SignUpDTO;
import com.example.demo.DTO.UserDataDTO;
import com.example.demo.Model.User;
import com.example.demo.Service.UserService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@AllArgsConstructor
public class UserController {

    private UserService userService;

    @GetMapping("/me")
    public UserDataDTO getCurrentUser(Authentication authentication) {

    User user = userService.getUser(authentication.getName());

    return new UserDataDTO(
            user.getEmail(),
            user.getFirstname(),
            user.getLastname(),
            user.getMobileNo(),
            user.getAddress(),
            user.getRole().name()
    );
    }

    @GetMapping("/users")
    public List<User> getUsers() {

        return userService.getUsers();

    }


    @PostMapping("/registerAdmin")
    public ResponseEntity<String> registerAdmin(@RequestBody SignUpDTO dto) {

        try {
            userService.registerAdmin(dto);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body("Account created successfully");

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

    }



}
