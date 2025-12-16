package com.eevent.event.service;

import com.eevent.event.client.NotificationClient;
import com.eevent.event.client.UserClient;
import com.eevent.event.dto.DashboardStats;
import com.eevent.event.dto.EventRequest;
import com.eevent.event.dto.EventResponse;
import com.eevent.event.dto.ParticipantResponse;
import com.eevent.event.model.Event;
import com.eevent.event.model.Registration;
import com.eevent.event.model.RegistrationStatus;
import com.eevent.event.repository.EventRepository;
import com.eevent.event.repository.RegistrationRepository;
import com.eevent.event.security.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;
    private final NotificationClient notificationClient;
    private final UserClient userClient;

    public EventService(EventRepository eventRepository,
                        RegistrationRepository registrationRepository,
                        NotificationClient notificationClient,
                        UserClient userClient) {
        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
        this.notificationClient = notificationClient;
        this.userClient = userClient;
    }

    public List<EventResponse> search(String keyword) {
        List<Event> events = eventRepository.search(keyword);
        return events.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public EventResponse getById(Long id) {
        Event event = eventRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Event not found"));
        return toResponse(event);
    }

    @Transactional
    public EventResponse create(EventRequest request) {
        UserPrincipal currentUser = requireUser();
        Event event = new Event();
        applyRequest(event, request);
        event.setOrganizerId(currentUser.getUserId());
        Event saved = eventRepository.save(event);
        return toResponse(saved);
    }

    @Transactional
    public EventResponse update(Long id, EventRequest request) {
        UserPrincipal currentUser = requireUser();
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        if (!event.getOrganizerId().equals(currentUser.getUserId())) {
            throw new SecurityException("Not allowed to update this event");
        }
        applyRequest(event, request);
        Event saved = eventRepository.save(event);
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        UserPrincipal currentUser = requireUser();
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        if (!event.getOrganizerId().equals(currentUser.getUserId())) {
            throw new SecurityException("Not allowed to delete this event");
        }
        eventRepository.delete(event);
    }

    @Transactional
    public void register(Long eventId) {
        UserPrincipal currentUser = requireUser();
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        if (registrationRepository.existsByEventIdAndUserId(eventId, currentUser.getUserId())) {
            throw new IllegalStateException("Already registered");
        }
        long count = registrationRepository.countByEventId(eventId);
        if (event.getMaxParticipants() != null && count >= event.getMaxParticipants()) {
            throw new IllegalStateException("Event is full");
        }
        Registration registration = new Registration();
        registration.setEventId(eventId);
        registration.setUserId(currentUser.getUserId());
        registration.setRegisteredAt(LocalDateTime.now());
        registration.setStatus(RegistrationStatus.PENDING);
        registrationRepository.save(registration);

        // Notify participant
        notificationClient.sendNotification(
                currentUser.getUserId(),
                "EVENT_REGISTRATION",
                "Vous etes inscrit a l'evenement " + event.getTitle());

        // Notify organizer about new participant
        if (event.getOrganizerId() != null) {
            notificationClient.sendNotification(
                    event.getOrganizerId(),
                    "NOUVEL_INSCRIT",
                    "Un participant (" + currentUser.getUsername() + ") s'est inscrit a votre evenement " + event.getTitle());
        }
    }

    @Transactional
    public void cancel(Long eventId) {
        UserPrincipal currentUser = requireUser();
        Optional<Registration> registrationOpt = registrationRepository.findByEventIdAndUserId(eventId, currentUser.getUserId());
        if (registrationOpt.isEmpty()) {
            throw new IllegalStateException("Registration not found");
        }
        registrationRepository.delete(registrationOpt.get());
        Event event = eventRepository.findById(eventId).orElseThrow(() -> new IllegalArgumentException("Event not found"));
        notificationClient.sendNotification(currentUser.getUserId(),
                "EVENT_CANCELLATION",
                "Vous avez annule votre inscription a " + event.getTitle());
    }

    public List<EventResponse> getOrganizerEvents() {
        UserPrincipal currentUser = requireUser();
        return eventRepository.findByOrganizerId(currentUser.getUserId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public DashboardStats getOrganizerStats() {
        UserPrincipal currentUser = requireUser();
        List<Event> events = eventRepository.findByOrganizerId(currentUser.getUserId());
        long totalEvents = events.size();
        LocalDateTime now = LocalDateTime.now();
        long upcoming = events.stream().filter(e -> e.getStartDate() != null && e.getStartDate().isAfter(now)).count();
        long past = totalEvents - upcoming;
        long totalParticipants = events.stream()
                .mapToLong(e -> registrationRepository.countByEventId(e.getId()))
                .sum();
        return new DashboardStats(totalEvents, totalParticipants, upcoming, past);
    }

    public List<ParticipantResponse> getParticipants(Long eventId) {
        Event event = requireOwnedEvent(eventId);
        return registrationRepository.findByEventId(event.getId())
                .stream()
                .map(this::toParticipantResponse)
                .toList();
    }

    @Transactional
    public void acceptParticipant(Long eventId, Long registrationId) {
        Event event = requireOwnedEvent(eventId);
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new IllegalArgumentException("Registration not found"));
        if (!registration.getEventId().equals(event.getId())) {
            throw new IllegalArgumentException("Registration does not belong to this event");
        }
        if (registration.getStatus() == RegistrationStatus.ACCEPTED) {
            return;
        }
        registration.setStatus(RegistrationStatus.ACCEPTED);
        registrationRepository.save(registration);
        notificationClient.sendNotification(
                registration.getUserId(),
                "INSCRIPTION_VALIDEE",
                "Votre inscription a ete acceptee pour l'evenement " + event.getTitle());
    }

    @Transactional
    public void removeParticipant(Long eventId, Long registrationId) {
        Event event = requireOwnedEvent(eventId);
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new IllegalArgumentException("Registration not found"));
        if (!registration.getEventId().equals(event.getId())) {
            throw new IllegalArgumentException("Registration does not belong to this event");
        }
        registrationRepository.delete(registration);
        notificationClient.sendNotification(
                registration.getUserId(),
                "INSCRIPTION_SUPPRIMEE",
                "Votre participation a l'evenement " + event.getTitle() + " a ete supprimee par l'organisateur");
    }

    private void applyRequest(Event event, EventRequest request) {
        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setType(request.getType());
        event.setLocation(request.getLocation());
        event.setStartDate(request.getStartDate());
        event.setEndDate(request.getEndDate());
        event.setMaxParticipants(request.getMaxParticipants());
        event.setImageUrl(request.getImageUrl());
        event.setDocumentUrl(request.getDocumentUrl());
    }

    private EventResponse toResponse(Event event) {
        EventResponse response = new EventResponse();
        response.setId(event.getId());
        response.setTitle(event.getTitle());
        response.setDescription(event.getDescription());
        response.setType(event.getType());
        response.setLocation(event.getLocation());
        response.setStartDate(event.getStartDate());
        response.setEndDate(event.getEndDate());
        response.setMaxParticipants(event.getMaxParticipants());
        response.setImageUrl(event.getImageUrl());
        response.setDocumentUrl(event.getDocumentUrl());
        response.setOrganizerId(event.getOrganizerId());
        long participants = registrationRepository.countByEventId(event.getId() == null ? -1L : event.getId());
        response.setCurrentParticipants(participants);
        return response;
    }

    private ParticipantResponse toParticipantResponse(Registration registration) {
        ParticipantResponse response = new ParticipantResponse();
        response.setId(registration.getId());
        response.setEventId(registration.getEventId());
        response.setUserId(registration.getUserId());
        response.setRegisteredAt(registration.getRegisteredAt());
        RegistrationStatus status = registration.getStatus() == null ? RegistrationStatus.PENDING : registration.getStatus();
        response.setStatus(status);
        userClient.getUser(registration.getUserId()).ifPresent(user -> {
            response.setFullName(user.getFullName());
            response.setEmail(user.getEmail());
        });
        return response;
    }

    private UserPrincipal requireUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new SecurityException("Authentication required");
        }
        return principal;
    }

    private Event requireOwnedEvent(Long eventId) {
        UserPrincipal currentUser = requireUser();
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        if (!event.getOrganizerId().equals(currentUser.getUserId())) {
            throw new SecurityException("Not allowed to manage participants");
        }
        return event;
    }
}
