package com.example.demo.Service;

import com.example.demo.DTO.SignInDTO;
import com.example.demo.DTO.SignUpDTO;
import com.example.demo.Model.User;
import com.example.demo.Repository.UserRepository;
import com.example.demo.config.PasswordConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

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

    public User registerAdmin(@RequestBody SignUpDTO dto) {

        if(userRepository.existsByEmail(dto.email())) {
            throw new IllegalArgumentException("Email Already Exists");
        }
        User user = User.builder()
                .email(dto.email())
                .password(passwordConfig.passwordEncoder().encode(dto.password()))
                .mobileNo(dto.mobileNo())
                .role(User.Role.ADMIN)
                .firstname(dto.firstName())
                .lastname(dto.lastName())
                .address(dto.address())
                .build();

        return userRepository.save(user);

    }

    public String login(SignInDTO dto) {
        User user = userRepository.findByEmail(dto.email())
                .orElseThrow(() ->
                        new BadCredentialsException("Invalid email"));

        if (!passwordConfig.passwordEncoder().matches(dto.password(), user.getPassword())) {
            throw new BadCredentialsException("Invalid password");
        }

        return jwtService.generateToken(user.getEmail(),user.getRole());
    }


    public List<User> getUsers(){

        return  userRepository.findAll();

    }


}
