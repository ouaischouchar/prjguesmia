import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { DashboardStats, EventItem, Registration } from '../../core/models';

@Component({
  selector: 'app-organizer-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './organizer-dashboard.component.html',
  styleUrls: ['./organizer-dashboard.component.scss']
})
export class OrganizerDashboardComponent implements OnInit {
  stats?: DashboardStats;
  events: EventItem[] = [];
  participantsByEvent: Record<number, Registration[]> = {};
  loading = true;
  error = '';
  success = '';
  editingId: number | null = null;

  form = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    type: [''],
    location: [''],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    maxParticipants: [''],
    imageUrl: [''],
    documentUrl: ['']
  });

  constructor(
    private fb: NonNullableFormBuilder,
    private api: ApiService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading = true;
    this.error = '';
    this.success = '';
    this.api.getOrganizerStats().subscribe({
      next: (stats) => this.stats = stats,
      error: () => this.error = 'Impossible de charger les statistiques'
    });
    this.api.getOrganizerEvents().subscribe({
      next: (events) => {
        this.events = events;
        this.loading = false;
        this.loadParticipantSnapshots();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Impossible de charger vos evenements';
        this.loading = false;
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error = '';
    this.success = '';
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      startDate: this.normalizeDate(raw.startDate),
      endDate: this.normalizeDate(raw.endDate),
      maxParticipants: raw.maxParticipants ? Number(raw.maxParticipants) : undefined
    };

    const action$ = this.editingId
      ? this.api.updateEvent(this.editingId, payload)
      : this.api.createEvent(payload);

    action$.subscribe({
      next: () => {
        this.success = this.editingId ? 'Evenement mis a jour' : 'Evenement cree';
        this.resetForm();
        this.refresh();
      },
      error: (err) => this.error = err?.error?.message || 'Action impossible'
    });
  }

  private normalizeDate(value: string | null | undefined): string | undefined {
    if (!value) return undefined;
    // Ensure seconds are present for backend LocalDateTime parsing (e.g., 2025-12-10T09:30 -> 2025-12-10T09:30:00)
    return value.length === 16 ? `${value}:00` : value;
  }

  edit(event: EventItem): void {
    if (!this.isOwner(event)) {
      this.error = 'Vous ne pouvez modifier que vos evenements';
      return;
    }
    this.editingId = event.id;
    this.form.patchValue({
      title: event.title,
      description: event.description,
      type: event.type,
      location: event.location,
      startDate: this.toDateInput(event.startDate),
      endDate: this.toDateInput(event.endDate),
      maxParticipants: event.maxParticipants ? String(event.maxParticipants) : '',
      imageUrl: event.imageUrl,
      documentUrl: event.documentUrl
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  delete(eventId: number): void {
    this.error = '';
    this.success = '';
    const target = this.events.find(e => e.id === eventId);
    if (target && !this.isOwner(target)) {
      this.error = 'Vous ne pouvez supprimer que vos evenements';
      return;
    }
    this.api.deleteEvent(eventId).subscribe({
      next: () => {
        this.success = 'Evenement supprime';
        this.refresh();
      },
      error: (err) => this.error = err?.error?.message || 'Suppression impossible'
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form.reset({
      type: '',
      location: '',
      maxParticipants: '',
      imageUrl: '',
      documentUrl: ''
    });
  }

  private toDateInput(value?: string): string {
    if (!value) return '';
    const date = new Date(value);
    const tzOffset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
  }

  isOwner(event: EventItem | null | undefined): boolean {
    if (!event || !this.auth.session) return false;
    return event.organizerId === this.auth.session.userId;
  }

  private loadParticipantSnapshots(): void {
    this.participantsByEvent = {};
    this.events.forEach(event => {
      if (!event.id) { return; }
      this.api.getParticipants(event.id).subscribe({
        next: (participants) => this.participantsByEvent[event.id!] = participants,
        error: () => this.participantsByEvent[event.id!] = []
      });
    });
  }

  participantsFor(eventId: number | undefined): Registration[] {
    if (!eventId) { return []; }
    return this.participantsByEvent[eventId] || [];
  }
}
