package com.eevent.event.client;

import com.eevent.event.dto.UserSummary;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.Optional;

@Component
public class UserClient {

    private final WebClient.Builder webClientBuilder;

    public UserClient(WebClient.Builder webClientBuilder) {
        this.webClientBuilder = webClientBuilder;
    }

    public Optional<UserSummary> getUser(Long userId) {
        if (userId == null) {
            return Optional.empty();
        }
        try {
            UserSummary user = webClientBuilder.build()
                    .get()
                    .uri("http://user-service/api/users/{id}", userId)
                    .retrieve()
                    .bodyToMono(UserSummary.class)
                    .block();
            return Optional.ofNullable(user);
        } catch (WebClientResponseException.NotFound ex) {
            return Optional.empty();
        } catch (Exception ex) {
            return Optional.empty();
        }
    }
}
