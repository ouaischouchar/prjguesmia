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
  submitting = false;
  participantActionId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private auth: AuthService
  ) { }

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
    if (!this.event || this.submitting) { return; }
    this.submitting = true;
    this.message = '';
    this.error = '';
    this.api.register(this.event.id).subscribe({
      next: () => {
        this.message = 'Inscription confirmée';
        this.submitting = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Inscription impossible';
        this.submitting = false;
      }
    });
  }

  cancel(): void {
    if (!this.event || this.submitting) { return; }
    this.submitting = true;
    this.message = '';
    this.error = '';
    this.api.cancel(this.event.id).subscribe({
      next: () => {
        this.message = 'Inscription annulée';
        this.submitting = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Impossible d’annuler';
        this.submitting = false;
      }
    });
  }

  isOrganizer(): boolean {
    return this.auth.isOrganizer();
  }

  isParticipantBusy(participant: Registration): boolean {
    return this.participantActionId === participant.id;
  }

  acceptParticipant(participant: Registration): void {
    if (!this.event || !participant?.id) { return; }
    this.message = '';
    this.error = '';
    this.participantActionId = participant.id;
    this.api.acceptParticipant(this.event.id, participant.id).subscribe({
      next: () => {
        this.message = (participant.fullName || 'Participant') + ' accepte';
        this.participantActionId = null;
        this.loadParticipants(this.event!.id);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Action impossible';
        this.participantActionId = null;
      }
    });
  }

  removeParticipant(participant: Registration): void {
    if (!this.event || !participant?.id) { return; }
    this.message = '';
    this.error = '';
    this.participantActionId = participant.id;
    this.api.removeParticipant(this.event.id, participant.id).subscribe({
      next: () => {
        this.message = (participant.fullName || 'Participant') + ' supprime';
        this.participantActionId = null;
        this.loadParticipants(this.event!.id);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Action impossible';
        this.participantActionId = null;
      }
    });
  }
}
