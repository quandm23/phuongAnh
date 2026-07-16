import { apiRequest } from "@/services/api/apiClient";
import { buildApiUrl } from "@/config/api";
import { ensureValidAccessToken } from "@/services/auth/authStore";
import type { PageResult } from "@/types/event";

export interface NotificationResponse {
  id: string;
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ACTION";
  read: boolean;
  readAt: string | null;
  actionUrl: string | null;
  createdAt: string | null;
}

export interface NotificationListParams {
  page?: number;
  size?: number;
  unreadOnly?: boolean;
}

export interface NotificationUnreadCountResponse {
  unreadCount: number;
}

export interface NotificationBroadcastRequest {
  recipientUserIds?: string[];
  recipientEmails?: string[];
  roles?: Array<"ADMIN" | "MEMBER">;
  allActiveUsers?: boolean;
  type: NotificationResponse["type"];
  title: string;
  message: string;
  actionUrl?: string | null;
  sendEmail: boolean;
  sendRealtime: boolean;
}

export interface NotificationBroadcastResponse {
  totalRecipients: number;
  totalCreated: number;
  realtimeDelivered: number;
  emailDelivered: number;
  emailFailed: number;
}

export type NotificationStreamEvent =
  | { event: "connected"; data: NotificationUnreadCountResponse }
  | { event: "notification"; data: NotificationResponse };

function buildQuery(params: NotificationListParams = {}) {
  const searchParams = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 10),
    unreadOnly: String(params.unreadOnly ?? false),
  });

  return searchParams.toString();
}

export function listMyNotifications(params?: NotificationListParams) {
  return apiRequest<PageResult<NotificationResponse>>({
    url: `/api/v1/notifications/me?${buildQuery(params)}`,
    method: "GET",
  });
}

export function markNotificationRead(notificationId: string) {
  return apiRequest<NotificationResponse>({
    url: `/api/v1/notifications/${notificationId}/read`,
    method: "PATCH",
  });
}

export function getUnreadNotificationCount() {
  return apiRequest<NotificationUnreadCountResponse>({
    url: "/api/v1/notifications/me/unread-count",
    method: "GET",
  });
}

export function markAllNotificationsRead() {
  return apiRequest<NotificationUnreadCountResponse>({
    url: "/api/v1/notifications/me/read-all",
    method: "PATCH",
  });
}

export function broadcastNotifications(payload: NotificationBroadcastRequest) {
  return apiRequest<NotificationBroadcastResponse>({
    url: "/api/v1/notifications/broadcast",
    method: "POST",
    data: payload,
  });
}

function parseSseBlock(block: string): NotificationStreamEvent | null {
  let eventName = "message";
  const dataLines: string[] = [];

  for (const line of block.split(/\r?\n/)) {
    if (line.startsWith("event:")) {
      eventName = line.slice("event:".length).trim();
    }

    if (line.startsWith("data:")) {
      dataLines.push(line.slice("data:".length).trim());
    }
  }

  if (dataLines.length === 0) {
    return null;
  }

  const rawData = dataLines.join("\n").trim();
  if (!rawData) {
    return null;
  }

  let data: NotificationUnreadCountResponse | NotificationResponse;
  try {
    data = JSON.parse(rawData) as NotificationUnreadCountResponse | NotificationResponse;
  } catch (error) {
    console.warn("Skipped invalid notification stream payload", error);
    return null;
  }

  if (eventName === "connected") {
    return { event: "connected", data: data as NotificationUnreadCountResponse };
  }

  if (eventName === "notification") {
    return { event: "notification", data: data as NotificationResponse };
  }

  return null;
}

export async function subscribeToNotificationStream(
  onEvent: (event: NotificationStreamEvent) => void,
  signal?: AbortSignal,
) {
  const token = await ensureValidAccessToken();

  if (!token) {
    return;
  }

  const response = await fetch(buildApiUrl("/api/v1/notifications/stream"), {
    headers: {
      Accept: "text/event-stream",
      Authorization: `Bearer ${token}`,
    },
    credentials: "include",
    signal,
  });

  if (!response.ok || !response.body) {
    throw new Error("Không thể mở luồng thông báo thời gian thực.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (!signal?.aborted) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split(/\r?\n\r?\n/);
    buffer = blocks.pop() ?? "";

    for (const block of blocks) {
      const event = parseSseBlock(block);
      if (event) {
        onEvent(event);
      }
    }
  }
}
