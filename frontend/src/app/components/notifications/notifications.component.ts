import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { NotificationItem } from '../../core/models';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit {
  notifications: NotificationItem[] = [];
  loading = true;
  error = '';
  unreadOnly = false;

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const userId = this.auth.session?.userId;
    if (!userId) {
      this.error = 'Veuillez vous connecter';
      this.loading = false;
      return;
    }
    this.loading = true;
    this.api.getNotifications(userId, this.unreadOnly).subscribe({
      next: (items) => {
        this.notifications = items;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Impossible de charger les notifications';
        this.loading = false;
      }
    });
  }

  markRead(id: number): void {
    this.api.markNotificationRead(id).subscribe({
      next: () => this.load(),
      error: () => this.error = 'Impossible de marquer comme lu'
    });
  }
}
