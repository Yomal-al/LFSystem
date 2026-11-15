package com.example.demo.Controller;

import com.example.demo.DTO.SIgnUpDTO;
import com.example.demo.Model.User;
import com.example.demo.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/")
@CrossOrigin
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    
    @PostMapping("/signup")
    public ResponseEntity<User> registerUser(@RequestBody SIgnUpDTO dto) {
        try {
            User savedUser = User.builder()
                    .email(dto.email())
                    .mobileNo(dto.mobileNo())
                    .role(User.Role.USER)
                    .username(dto.username())
                    .build();

            userRepository.save(savedUser);
            return ResponseEntity.ok(savedUser);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody User user) {
        String username = user.getUsername();
        String password = user.getPassword();
        User existingUser = userRepository.findByUsername(username);

        if (existingUser == null) {
            return ResponseEntity.status(404).body("User not found");
        }
        if (!existingUser.getPassword().equals(password)) {
            return ResponseEntity.status(401).body("Incorrect password");
        }

        return ResponseEntity.ok(existingUser);
    }

}