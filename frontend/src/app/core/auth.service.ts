import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from './api.config';
import { AuthResponse, UserSession } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private sessionSubject = new BehaviorSubject<UserSession | null>(this.readSession());
  readonly session$ = this.sessionSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  get session(): UserSession | null {
    return this.sessionSubject.value;
  }

  get token(): string {
    return this.session?.token ?? '';
  }

  isAuthenticated(): boolean {
    return !!this.session?.token;
  }

  isOrganizer(): boolean {
    return this.session?.role === 'ROLE_ORGANIZER';
  }

  login(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/api/auth/login`, payload)
      .pipe(tap(res => this.persistSession({ ...res, email: payload.email })));
  }

  register(payload: { email: string; password: string; fullName: string; role: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/api/auth/register`, payload)
      .pipe(tap(res => this.persistSession({ ...res, email: payload.email })));
  }

  logout(): void {
    localStorage.removeItem('session');
    this.sessionSubject.next(null);
    this.router.navigate(['/login']);
  }

  private persistSession(session: UserSession): void {
    localStorage.setItem('session', JSON.stringify(session));
    this.sessionSubject.next(session);
  }

  private readSession(): UserSession | null {
    const raw = localStorage.getItem('session');
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as UserSession;
    } catch {
      return null;
    }
  }
}
