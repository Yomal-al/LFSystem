package com.example.demo.Service;

import com.example.demo.DTO.SIgnUpDTO;
import com.example.demo.Model.User;
import com.example.demo.Repository.UserRepository;
import com.example.demo.config.PasswordConfig;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

@Service
@AllArgsConstructor
@NoArgsConstructor
public class UserService {

    private UserRepository userRepository;
    private PasswordConfig passwordConfig;

    public User register(@RequestBody SIgnUpDTO dto) {

       if(userRepository.findByEmail(dto.email())) {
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



}
