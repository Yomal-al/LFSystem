package com.example.demo.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@Service
public class TurnstileService {

    private static final String URL =
            "https://challenges.cloudflare.com/turnstile/v0/siteverify";

    private final RestClient client = RestClient.create();
    private final String secret;

    public TurnstileService(@Value("${turnstile.secret}") String secret) {
        this.secret = secret;
    }

    public void check(String token) {
        if (token == null || token.isBlank() || !isHuman(token)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Human check failed");
        }
    }

    private boolean isHuman(String token) {
        try {
            Map<?, ?> result = client.post().uri(URL)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("secret", secret, "response", token))
                    .retrieve()
                    .body(Map.class);
            return result != null && Boolean.TRUE.equals(result.get("success"));
        } catch (RestClientException ex) {
            return false; // if Cloudflare can't be reached, refuse
        }
    }
}