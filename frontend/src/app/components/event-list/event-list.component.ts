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
    keyword: ['']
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
    this.error = '';
    const raw = this.filters.getRawValue();
    const keyword = this.cleanText(raw.keyword);
    const request$ = this.isOrganizer()
      ? this.api.getOrganizerEvents()
      : this.api.searchEvents({ keyword });

    request$.subscribe({
      next: (events) => {
        let list = events;
        if (this.isOrganizer() && keyword) {
          const lower = keyword.toLowerCase();
          list = events.filter(e =>
            (e.title && e.title.toLowerCase().includes(lower)) ||
            (e.description && e.description.toLowerCase().includes(lower)) ||
            (e.location && e.location.toLowerCase().includes(lower))
          );
        }
        this.events = list;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Impossible de recuperer les evenements';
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
        this.message = 'Inscription confirmee';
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
        this.message = 'Inscription annulee';
      },
      error: (err) => {
        this.error = err?.error?.message || 'Impossible dannuler';
      }
    });
  }

  private cleanText(value: string | null | undefined): string | undefined {
    if (value == null) return undefined;
    const trimmed = value.trim();
    return trimmed ? trimmed : undefined;
  }

  isOrganizer(): boolean {
    return this.auth.isOrganizer();
  }
}
