export type EventStatus =
  | "DRAFT"
  | "REGISTRATION_OPEN"
  | "UPCOMING"
  | "ONGOING"
  | "ENDED"
  | "CANCELLED";

export type EventRegistrationStatus = "REGISTERED" | "CANCELLED";
export type EventCheckInMethod = "QR";

export interface EventAgendaItemRequest {
  title: string;
  description?: string | null;
  startAt: string;
  endAt: string;
  displayOrder?: number | null;
}

export interface EventSpeakerRequest {
  fullName: string;
  title?: string | null;
  organization?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  displayOrder?: number | null;
}

export interface EventGalleryItemRequest {
  imageUrl: string;
  caption?: string | null;
  altText?: string | null;
  displayOrder?: number | null;
}

export interface EventUpsertRequest {
  title: string;
  slug?: string | null;
  description: string;
  coverImageUrl?: string | null;
  locationName: string;
  locationAddress?: string | null;
  startAt: string;
  endAt: string;
  registrationDeadline: string;
  capacity: number;
  status: EventStatus;
  agenda: EventAgendaItemRequest[];
  speakers: EventSpeakerRequest[];
  gallery: EventGalleryItemRequest[];
}

export interface EventAgendaItem {
  id: string;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string;
  displayOrder: number;
}

export interface EventSpeaker {
  id: string;
  fullName: string;
  title: string | null;
  organization: string | null;
  avatarUrl: string | null;
  bio: string | null;
  displayOrder: number;
}

export interface EventGalleryItem {
  id: string;
  imageUrl: string;
  caption: string | null;
  altText: string | null;
  displayOrder: number;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  scholarProfileId: string;
  scholarName: string;
  scholarEmail: string;
  status: EventRegistrationStatus;
  qrToken: string;
  registeredAt: string;
  cancelledAt: string | null;
  attended: boolean;
  checkedInAt: string | null;
}

export interface EventAttendance {
  id: string;
  registrationId: string;
  eventId: string;
  eventTitle: string;
  scholarProfileId: string;
  scholarName: string;
  scholarEmail: string;
  verifiedByUserId: string;
  verifiedByEmail: string;
  checkedInAt: string;
  method: EventCheckInMethod;
  note: string | null;
}

export interface EventResponse {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverImageUrl: string | null;
  locationName: string;
  locationAddress: string | null;
  startAt: string;
  endAt: string;
  registrationDeadline: string;
  capacity: number;
  registeredCount: number;
  remainingCapacity: number;
  registrationOpen: boolean;
  registeredByCurrentUser: boolean;
  status: EventStatus;
  agenda: EventAgendaItem[];
  speakers: EventSpeaker[];
  gallery: EventGalleryItem[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface PageResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
