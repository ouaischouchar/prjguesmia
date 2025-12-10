package com.eevent.event.dto;

public class DashboardStats {
    private long totalEvents;
    private long totalParticipants;
    private long upcomingEvents;
    private long pastEvents;

    public DashboardStats() {
    }

    public DashboardStats(long totalEvents, long totalParticipants, long upcomingEvents, long pastEvents) {
        this.totalEvents = totalEvents;
        this.totalParticipants = totalParticipants;
        this.upcomingEvents = upcomingEvents;
        this.pastEvents = pastEvents;
    }

    public long getTotalEvents() {
        return totalEvents;
    }

    public void setTotalEvents(long totalEvents) {
        this.totalEvents = totalEvents;
    }

    public long getTotalParticipants() {
        return totalParticipants;
    }

    public void setTotalParticipants(long totalParticipants) {
        this.totalParticipants = totalParticipants;
    }

    public long getUpcomingEvents() {
        return upcomingEvents;
    }

    public void setUpcomingEvents(long upcomingEvents) {
        this.upcomingEvents = upcomingEvents;
    }

    public long getPastEvents() {
        return pastEvents;
    }

    public void setPastEvents(long pastEvents) {
        this.pastEvents = pastEvents;
    }
}
