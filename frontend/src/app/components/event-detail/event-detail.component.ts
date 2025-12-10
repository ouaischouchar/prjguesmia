import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { EventItem, Registration } from '../../core/models';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.scss']
})
export class EventDetailComponent implements OnInit {
  event?: EventItem;
  participants: Registration[] = [];
  loading = true;
  message = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.fetchEvent(id);
  }

  fetchEvent(id: number): void {
    this.loading = true;
    this.api.getEvent(id).subscribe({
      next: (event) => {
        this.event = event;
        this.loading = false;
        if (this.auth.isOrganizer()) {
          this.loadParticipants(event.id);
        }
      },
      error: (err) => {
        this.error = err?.error?.message || 'Événement introuvable';
        this.loading = false;
      }
    });
  }

  loadParticipants(id: number): void {
    this.api.getParticipants(id).subscribe({
      next: (participants) => this.participants = participants,
      error: () => this.participants = []
    });
  }

  register(): void {
    if (!this.event) { return; }
    this.message = '';
    this.error = '';
    this.api.register(this.event.id).subscribe({
      next: () => this.message = 'Inscription confirmée',
      error: (err) => this.error = err?.error?.message || 'Inscription impossible'
    });
  }

  cancel(): void {
    if (!this.event) { return; }
    this.message = '';
    this.error = '';
    this.api.cancel(this.event.id).subscribe({
      next: () => this.message = 'Inscription annulée',
      error: (err) => this.error = err?.error?.message || 'Impossible d’annuler'
    });
  }

  isOrganizer(): boolean {
    return this.auth.isOrganizer();
  }
}
