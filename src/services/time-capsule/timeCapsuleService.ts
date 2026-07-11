import { apiRequest } from "@/services/api/apiClient";

export type TimeCapsuleStatus = "SCHEDULED" | "SENT" | "CANCELLED" | "FAILED";

export interface TimeCapsuleCreateRequest {
  pinId?: string | null;
  recipientEmail?: string | null;
  message: string;
  deliverOn: string;
}

export interface TimeCapsuleResponse {
  id: string;
  pinId: string;
  scholarName: string;
  islandName: string;
  provinceName: string;
  pinNote: string;
  recipientEmail: string;
  message: string;
  deliverOn: string;
  status: TimeCapsuleStatus;
  sentAt: string | null;
  failureReason: string | null;
  createdAt: string | null;
}

export function createTimeCapsule(payload: TimeCapsuleCreateRequest) {
  return apiRequest<TimeCapsuleResponse>({
    url: "/api/v1/time-capsules",
    method: "POST",
    data: payload,
  });
}

export function listMyTimeCapsules() {
  return apiRequest<TimeCapsuleResponse[]>({
    url: "/api/v1/time-capsules/me",
    method: "GET",
  });
}

export function cancelTimeCapsule(id: string) {
  return apiRequest<TimeCapsuleResponse>({
    url: `/api/v1/time-capsules/${id}/cancel`,
    method: "PATCH",
  });
}
