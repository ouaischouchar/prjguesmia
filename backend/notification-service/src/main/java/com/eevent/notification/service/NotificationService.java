package com.eevent.notification.service;

import com.eevent.notification.dto.NotificationRequest;
import com.eevent.notification.model.Notification;
import com.eevent.notification.repository.NotificationRepository;
import com.eevent.notification.security.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public Notification create(NotificationRequest request) {
        Notification notification = new Notification();
        notification.setUserId(request.getUserId());
        notification.setTitle(request.getTitle());
        notification.setMessage(request.getMessage());
        notification.setCreatedAt(LocalDateTime.now());
        notification.setReadFlag(false);
        return notificationRepository.save(notification);
    }

    public List<Notification> getForUser(Long userId, boolean unreadOnly) {
        requireOwnerOrOrganizer(userId);
        if (unreadOnly) {
            return notificationRepository.findByUserIdAndReadFlagFalseOrderByCreatedAtDesc(userId);
        }
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public void markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found"));
        notification.setReadFlag(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public Notification simulateReminder(Long userId, String title) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setTitle(title);
        notification.setMessage("Reminder: " + title);
        notification.setCreatedAt(LocalDateTime.now());
        notification.setReadFlag(false);
        return notificationRepository.save(notification);
    }

    private void requireOwnerOrOrganizer(Long userId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            return;
        }
        if (!userId.equals(principal.getUserId()) && !"ROLE_ORGANIZER".equals(principal.getRole())) {
            throw new SecurityException("Not allowed to view notifications for this user");
        }
    }
}
