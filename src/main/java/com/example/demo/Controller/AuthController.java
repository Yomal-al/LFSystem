package com.example.demo.Controller;

import com.example.demo.Model.User;
import com.example.demo.Repository.UserSignInRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
@RestController

public class AuthController {

    @Autowired
    private UserSignInRepository userSignInRepository;

    
    @PostMapping("/signup")
    public ResponseEntity<User> registerUser(@RequestBody User user) {
        try {
            User savedUser = userSignInRepository.save(user);
            return ResponseEntity.ok(savedUser);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody User user) {
        String username = user.getUsername();
        String password = user.getPassword();
        User existingUser = userSignInRepository.findByUsername(username);

        if (existingUser == null) {
            return ResponseEntity.status(404).body("User not found");
        }
        if (!existingUser.getPassword().equals(password)) {
            return ResponseEntity.status(401).body("Incorrect password");
        }

        return ResponseEntity.ok(existingUser);
    }

}