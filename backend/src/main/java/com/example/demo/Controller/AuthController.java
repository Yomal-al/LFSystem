package com.example.demo.Controller;

import com.example.demo.DTO.GoogleLoginDTO;
import com.example.demo.DTO.SignUpDTO;
import com.example.demo.DTO.SignInDTO;
import com.example.demo.Model.User;
import com.example.demo.Service.GoogleLoginService;
import com.example.demo.Service.TurnstileService;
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
    private final TurnstileService turnstileService;
    private final GoogleLoginService googleLoginService;

    
    @PostMapping("/signup")
    public ResponseEntity<String> registerUser(
            @RequestHeader(value = "X-Turnstile-Token", required = false) String humanToken,
            @Valid @RequestBody SignUpDTO dto) {

        turnstileService.check(humanToken);


        try {


            userService.register(dto);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body("Account created successfully");

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

    }

    @PostMapping("/signin")
    public ResponseEntity<Map<String ,String>> loginUser(
            @RequestHeader(value = "X-Turnstile-Token", required = false) String humanToken,
            @RequestBody SignInDTO dto) {

        turnstileService.check(humanToken);

        String token = userService.login(dto);
        return ResponseEntity.ok(Map.of("token", token));
    }


    @PostMapping("/google")
    public ResponseEntity<Map<String, String>> googleLogin(@Valid @RequestBody GoogleLoginDTO dto) {
        return ResponseEntity.ok(Map.of("token", googleLoginService.login(dto.credential())));
    }






}