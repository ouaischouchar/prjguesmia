export interface AuthResponse {
  token: string;
  role: string;
  userId: number;
}

export interface UserSession extends AuthResponse {
  email: string;
}

export interface EventItem {
  id: number;
  title: string;
  description: string;
  type?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  maxParticipants?: number;
  imageUrl?: string;
  documentUrl?: string;
  organizerId?: number;
  currentParticipants?: number;
}

export type EventPayload = Omit<EventItem, 'id' | 'organizerId' | 'currentParticipants'>;

export interface DashboardStats {
  totalEvents: number;
  totalParticipants: number;
  upcomingEvents: number;
  pastEvents: number;
}

export type RegistrationStatus = 'PENDING' | 'ACCEPTED';

export interface Registration {
  id: number;
  eventId: number;
  userId: number;
  registeredAt: string;
  status: RegistrationStatus;
  fullName?: string;
  email?: string;
}

export interface NotificationItem {
  id: number;
  userId: number;
  title: string;
  message: string;
  readFlag: boolean;
  createdAt: string;
}
