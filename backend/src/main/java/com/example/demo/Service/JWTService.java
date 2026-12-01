package com.example.demo.Service;
import com.example.demo.Model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JWTService {

    private SecretKey secretKey;
    private final Long exptime =15 * 60 * 1000L;  //15 min


    public JWTService(@Value("${jwt.secret}") String secret) {

        this.secretKey= Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(String email, User.Role role) {
        Date now = new Date();
        return Jwts.builder()
                .subject(email)
                .issuedAt(now)
                .claim("role", role)
                .expiration(new Date(now.getTime() + exptime))
                .signWith(secretKey)
                .compact();
    }

    public Claims parseAndValidate(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String getToken(String authorization){

        if (authorization != null && authorization.startsWith("Bearer")) {
            return authorization.substring(7);
        }else {
            return "token error";
        }

    }


}
