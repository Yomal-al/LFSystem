package com.example.demo.Controller;

import com.example.demo.DTO.SignUpDTO;
import com.example.demo.DTO.SignInDTO;
import com.example.demo.Model.User;
import com.example.demo.Service.UserService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    
    @PostMapping("/signup")
    public ResponseEntity<String> registerUser(@Valid @RequestBody SignUpDTO dto) {
        try {
            userService.register(dto);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body("Account created successfully");

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

    }

    @PostMapping("/signin")
    public ResponseEntity<Map<String ,String>> loginUser(@RequestBody SignInDTO dto) {

        String token = userService.login(dto);
        return ResponseEntity.ok(Map.of("token", token));
    }

    @GetMapping("/users")
    public List<User> getUsers(@RequestParam(required = false) String email) {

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