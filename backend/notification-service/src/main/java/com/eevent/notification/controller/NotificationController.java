package com.eevent.notification.controller;

import com.eevent.notification.dto.NotificationRequest;
import com.eevent.notification.model.Notification;
import com.eevent.notification.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostMapping
    public ResponseEntity<Notification> create(@Valid @RequestBody NotificationRequest request) {
        return ResponseEntity.ok(notificationService.create(request));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> byUser(@PathVariable Long userId,
                                                     @RequestParam(defaultValue = "false") boolean unreadOnly) {
        return ResponseEntity.ok(notificationService.getForUser(userId, unreadOnly));
    }

    @PostMapping("/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/simulate-reminders")
    public ResponseEntity<Notification> simulate(@RequestParam Long userId,
                                                 @RequestParam(defaultValue = "Reminder de votre événement") String title) {
        return ResponseEntity.ok(notificationService.simulateReminder(userId, title));
    }
}
