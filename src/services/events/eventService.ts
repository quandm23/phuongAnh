import { apiRequest } from "@/services/api/apiClient";
import { ApiClientError, getStoredAuthSession } from "@/services/auth/authService";
import type {
  EventAttendance,
  EventGalleryItem,
  EventGalleryItemRequest,
  EventRegistration,
  EventResponse,
  EventStatus,
  EventUpsertRequest,
  PageResult,
} from "@/types/event";

function getAccessToken() {
  const session = getStoredAuthSession();
  if (!session?.accessToken) {
    throw new ApiClientError("Vui lòng đăng nhập để sử dụng chức năng sự kiện.", 401);
  }
  return session.accessToken;
}

function authHeaders() {
  return { Authorization: `Bearer ${getAccessToken()}` };
}

export interface EventListParams {
  page?: number;
  size?: number;
  sort?: string;
  direction?: "ASC" | "DESC";
  status?: EventStatus | "ALL";
  keyword?: string;
}

function buildQuery(params: EventListParams = {}) {
  const searchParams = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 12),
    sort: params.sort ?? "startAt",
    direction: params.direction ?? "ASC",
  });

  if (params.status && params.status !== "ALL") {
    searchParams.set("status", params.status);
  }

  if (params.keyword?.trim()) {
    searchParams.set("keyword", params.keyword.trim());
  }

  return searchParams.toString();
}

export function listEvents(params?: EventListParams) {
  return apiRequest<PageResult<EventResponse>>({
    url: `/api/v1/events?${buildQuery(params)}`,
    method: "GET",
    headers: authHeaders(),
  });
}

export function getEvent(eventId: string) {
  return apiRequest<EventResponse>({
    url: `/api/v1/events/${eventId}`,
    method: "GET",
    headers: authHeaders(),
  });
}

export function createEvent(payload: EventUpsertRequest) {
  return apiRequest<EventResponse>({
    url: "/api/v1/events",
    method: "POST",
    data: payload,
    headers: authHeaders(),
  });
}

export function updateEvent(eventId: string, payload: EventUpsertRequest) {
  return apiRequest<EventResponse>({
    url: `/api/v1/events/${eventId}`,
    method: "PUT",
    data: payload,
    headers: authHeaders(),
  });
}

export function deleteEvent(eventId: string) {
  return apiRequest<void>({
    url: `/api/v1/events/${eventId}`,
    method: "DELETE",
    headers: authHeaders(),
  });
}

export function registerForEvent(eventId: string) {
  return apiRequest<EventRegistration>({
    url: `/api/v1/events/${eventId}/registrations`,
    method: "POST",
    headers: authHeaders(),
  });
}

export function cancelEventRegistration(eventId: string) {
  return apiRequest<EventRegistration>({
    url: `/api/v1/events/${eventId}/registrations/me`,
    method: "DELETE",
    headers: authHeaders(),
  });
}

export function listEventRegistrations(eventId: string) {
  return apiRequest<EventRegistration[]>({
    url: `/api/v1/events/${eventId}/registrations`,
    method: "GET",
    headers: authHeaders(),
  });
}

export function checkInEventQr(qrToken: string, note?: string) {
  return apiRequest<EventAttendance>({
    url: "/api/v1/events/check-in",
    method: "POST",
    data: { qrToken, note: note?.trim() || null },
    headers: authHeaders(),
  });
}

export function listEventAttendance(eventId: string) {
  return apiRequest<EventAttendance[]>({
    url: `/api/v1/events/${eventId}/attendance`,
    method: "GET",
    headers: authHeaders(),
  });
}

export function addEventGalleryItem(eventId: string, payload: EventGalleryItemRequest) {
  return apiRequest<EventGalleryItem>({
    url: `/api/v1/events/${eventId}/gallery`,
    method: "POST",
    data: payload,
    headers: authHeaders(),
  });
}

export function deleteEventGalleryItem(itemId: string) {
  return apiRequest<void>({
    url: `/api/v1/events/gallery/${itemId}`,
    method: "DELETE",
    headers: authHeaders(),
  });
}
