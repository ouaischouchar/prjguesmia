import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { EventItem } from '../../core/models';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.scss']
})
export class EventListComponent implements OnInit {
  events: EventItem[] = [];
  loading = false;
  message = '';
  error = '';

  filters = this.fb.group({
    keyword: [''],
    location: [''],
    dateFrom: [''],
    dateTo: ['']
  });

  constructor(
    private fb: NonNullableFormBuilder,
    private api: ApiService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading = true;
    this.api.searchEvents(this.filters.value).subscribe({
      next: (events) => {
        this.events = events;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Impossible de récupérer les événements';
        this.loading = false;
      }
    });
  }

  resetFilters(): void {
    this.filters.reset();
    this.loadEvents();
  }

  register(eventId: number): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    this.error = '';
    this.message = '';
    this.api.register(eventId).subscribe({
      next: () => {
        this.message = 'Inscription confirmée';
      },
      error: (err) => {
        this.error = err?.error?.message || 'Inscription impossible';
      }
    });
  }

  cancel(eventId: number): void {
    this.error = '';
    this.message = '';
    this.api.cancel(eventId).subscribe({
      next: () => {
        this.message = 'Inscription annulée';
      },
      error: (err) => {
        this.error = err?.error?.message || 'Impossible d’annuler';
      }
    });
  }

  isOrganizer(): boolean {
    return this.auth.isOrganizer();
  }
}
