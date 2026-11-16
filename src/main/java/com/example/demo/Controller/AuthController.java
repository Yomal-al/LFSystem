package com.example.demo.Controller;

import com.example.demo.DTO.SignUpDTO;
import com.example.demo.DTO.SignInDTO;
import com.example.demo.Model.User;
import com.example.demo.Service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    
    @PostMapping("/signup")
    public ResponseEntity<User> registerUser(@Valid @RequestBody SignUpDTO dto) {
        try {
            userService.register(dto);
            return ResponseEntity.status(HttpStatus.CREATED).build();

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody SignInDTO) {

        try {
            userService.e
        }

        return  ResponseEntity.status(HttpStatus.OK).build();
    }



}