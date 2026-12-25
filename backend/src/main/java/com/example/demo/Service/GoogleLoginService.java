package com.example.demo.Service;

import com.example.demo.Model.User;
import com.example.demo.Repository.UserRepository;
import com.example.demo.config.PasswordConfig;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class GoogleLoginService {

    private static final Set<String> ISSUERS =
            Set.of("https://accounts.google.com", "accounts.google.com");

    private final UserRepository users;
    private final PasswordConfig passwords;
    private final JWTService jwtService;
    private final NimbusJwtDecoder google;

    public GoogleLoginService(@Value("${google.client-id}") String clientId,
                              UserRepository users, PasswordConfig passwords, JWTService jwtService) {
        this.users = users;
        this.passwords = passwords;
        this.jwtService = jwtService;
        this.google = NimbusJwtDecoder
                .withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs").build();
        this.google.setJwtValidator(new DelegatingOAuth2TokenValidator<Jwt>(
                new JwtTimestampValidator(),
                new JwtClaimValidator<Object>("iss",
                        iss -> iss != null && ISSUERS.contains(iss.toString())),
                new JwtClaimValidator<List<String>>("aud",
                        aud -> aud != null && aud.contains(clientId))));
    }

    public String login(String credential) {
        Jwt token;
        try {
            token = google.decode(credential);
        } catch (JwtException ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google sign-in failed");
        }
        User user = users.findByGoogleSub(token.getSubject()).orElseGet(() -> create(token));
        return jwtService.generateToken(user.getEmail(), user.getRole());
    }

    private User create(Jwt token) {
        String email = token.getClaimAsString("email");
        if (email == null || !Boolean.TRUE.equals(token.getClaimAsBoolean("email_verified"))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email is not verified");
        }
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Sign in with your password");
        }
        return users.save(User.builder()
                .email(email)
                .googleSub(token.getSubject())
                .password(passwords.passwordEncoder().encode(UUID.randomUUID().toString()))
                .firstname(token.getClaimAsString("given_name"))
                .lastname(token.getClaimAsString("family_name"))
                .role(User.Role.USER)
                .build());
    }
}