package com.eevent.event.client;

import com.eevent.event.dto.NotificationRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Component
public class NotificationClient {

    private final WebClient.Builder webClientBuilder;

    public NotificationClient(WebClient.Builder webClientBuilder) {
        this.webClientBuilder = webClientBuilder;
    }

    public void sendNotification(Long userId, String title, String message) {
        NotificationRequest request = new NotificationRequest(userId, title, message);
        webClientBuilder.build()
                .post()
                .uri("http://notification-service/api/notifications")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(Void.class)
                .onErrorResume(ex -> {
                    // swallow notification errors to not break main flow
                    return Mono.empty();
                })
                .subscribe();
    }
}
