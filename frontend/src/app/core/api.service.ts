import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { DashboardStats, EventItem, EventPayload, NotificationItem, Registration } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  searchEvents(filters: { keyword?: string }): Observable<EventItem[]> {
    let params = new HttpParams();
    if (filters.keyword) {
      params = params.set('keyword', filters.keyword);
    }
    return this.http.get<EventItem[]>(`${API_BASE_URL}/api/events`, { params });
  }

  getEvent(id: number): Observable<EventItem> {
    return this.http.get<EventItem>(`${API_BASE_URL}/api/events/${id}`);
  }

  createEvent(payload: EventPayload): Observable<EventItem> {
    return this.http.post<EventItem>(`${API_BASE_URL}/api/events`, payload);
  }

  updateEvent(id: number, payload: EventPayload): Observable<EventItem> {
    return this.http.put<EventItem>(`${API_BASE_URL}/api/events/${id}`, payload);
  }

  deleteEvent(id: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/api/events/${id}`);
  }

  register(eventId: number): Observable<void> {
    return this.http.post<void>(`${API_BASE_URL}/api/events/${eventId}/register`, {});
  }

  cancel(eventId: number): Observable<void> {
    return this.http.post<void>(`${API_BASE_URL}/api/events/${eventId}/cancel`, {});
  }

  getOrganizerEvents(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(`${API_BASE_URL}/api/events/organizer/me`);
  }

  getOrganizerStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${API_BASE_URL}/api/events/organizer/me/stats`);
  }

  getParticipants(eventId: number): Observable<Registration[]> {
    return this.http.get<Registration[]>(`${API_BASE_URL}/api/events/${eventId}/participants`);
  }

  acceptParticipant(eventId: number, registrationId: number): Observable<void> {
    return this.http.post<void>(`${API_BASE_URL}/api/events/${eventId}/participants/${registrationId}/accept`, {});
  }

  removeParticipant(eventId: number, registrationId: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/api/events/${eventId}/participants/${registrationId}`);
  }

  getNotifications(userId: number, unreadOnly = false): Observable<NotificationItem[]> {
    const params = new HttpParams().set('unreadOnly', String(unreadOnly));
    return this.http.get<NotificationItem[]>(`${API_BASE_URL}/api/notifications/user/${userId}`, { params });
  }

  markNotificationRead(id: number): Observable<void> {
    return this.http.post<void>(`${API_BASE_URL}/api/notifications/${id}/read`, {});
  }
}
