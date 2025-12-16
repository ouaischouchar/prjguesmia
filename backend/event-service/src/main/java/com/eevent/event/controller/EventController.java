package com.eevent.event.controller;

import com.eevent.event.dto.DashboardStats;
import com.eevent.event.dto.EventRequest;
import com.eevent.event.dto.EventResponse;
import com.eevent.event.dto.ParticipantResponse;
import com.eevent.event.service.EventService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public ResponseEntity<List<EventResponse>> search(
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(eventService.search(keyword));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getById(id));
    }

    @PostMapping
    public ResponseEntity<EventResponse> create(@Valid @RequestBody EventRequest request) {
        return ResponseEntity.ok(eventService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EventResponse> update(@PathVariable Long id, @Valid @RequestBody EventRequest request) {
        return ResponseEntity.ok(eventService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        eventService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/register")
    public ResponseEntity<Void> register(@PathVariable Long id) {
        eventService.register(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Void> cancel(@PathVariable Long id) {
        eventService.cancel(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/organizer/me")
    public ResponseEntity<List<EventResponse>> getOrganizerEvents() {
        return ResponseEntity.ok(eventService.getOrganizerEvents());
    }

    @GetMapping("/organizer/me/stats")
    public ResponseEntity<DashboardStats> stats() {
        return ResponseEntity.ok(eventService.getOrganizerStats());
    }

    @GetMapping("/{id}/participants")
    public ResponseEntity<List<ParticipantResponse>> participants(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getParticipants(id));
    }

    @PostMapping("/{eventId}/participants/{registrationId}/accept")
    public ResponseEntity<Void> acceptParticipant(@PathVariable Long eventId, @PathVariable Long registrationId) {
        eventService.acceptParticipant(eventId, registrationId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{eventId}/participants/{registrationId}")
    public ResponseEntity<Void> removeParticipant(@PathVariable Long eventId, @PathVariable Long registrationId) {
        eventService.removeParticipant(eventId, registrationId);
        return ResponseEntity.noContent().build();
    }
}
