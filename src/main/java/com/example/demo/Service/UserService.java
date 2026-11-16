package com.example.demo.Service;

import com.example.demo.DTO.SignInDTO;
import com.example.demo.DTO.SignUpDTO;
import com.example.demo.Model.User;
import com.example.demo.Repository.UserRepository;
import com.example.demo.config.PasswordConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordConfig passwordConfig;
    private final JWTService jwtService;

    public User register(@RequestBody SignUpDTO dto) {

       if(userRepository.existsByEmail(dto.email())) {
           throw new IllegalArgumentException("Email Already Exists");
       }
       User user = User.builder()
               .email(dto.email())
               .password(passwordConfig.passwordEncoder().encode(dto.password()))
               .mobileNo(dto.mobileNo())
               .role(User.Role.USER)
               .firstname(dto.firstName())
               .lastname(dto.lastName())
               .address(dto.address())
               .build();

       return userRepository.save(user);

    }

    public JWTService login(@RequestBody SignInDTO dto) {

        if(userRepository.existsByEmail(dto.email())) {



            return jwtService.generateToken(dto.email());


        }
        throw new IllegalArgumentException("User doesn t Exists");

    }



}
