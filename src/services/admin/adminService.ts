import { apiRequest } from "@/services/api/apiClient";
import type { MapCycle, MapIsland, MapPin, ScholarProfile, ScholarVerificationStatus } from "@/types/app";
import type { PageResult } from "@/types/event";

export interface AdminListParams {
  page?: number;
  size?: number;
  sort?: string;
  direction?: "ASC" | "DESC";
  keyword?: string;
}

export interface AdminScholarListParams extends AdminListParams {
  verificationStatus?: ScholarVerificationStatus | "ALL";
}

export interface AdminPinListParams extends AdminListParams {
  moderationStatus?: "PENDING" | "APPROVED" | "REJECTED" | "ALL";
}

function buildQuery(params: Record<string, string | number | undefined | null>) {
  const searchParams = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 20),
    sort: String(params.sort ?? "createdAt"),
    direction: String(params.direction ?? "DESC"),
  });

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== "ALL") {
      searchParams.set(key, String(value));
    }
  });

  return searchParams.toString();
}

export function listAdminScholars(params: AdminScholarListParams = {}) {
  return apiRequest<PageResult<ScholarProfile>>({
    url: `/api/v1/admin/scholars?${buildQuery({ ...params })}`,
    method: "GET",
  });
}

export function approveScholar(scholarId: string) {
  return apiRequest<ScholarProfile>({
    url: `/api/v1/admin/verification/scholars/${scholarId}/approve`,
    method: "PATCH",
  });
}

export function rejectScholar(scholarId: string, reason = "Từ chối từ trang quản trị") {
  return apiRequest<ScholarProfile>({
    url: `/api/v1/admin/verification/scholars/${scholarId}/reject`,
    method: "PATCH",
    data: { reason },
  });
}

export function listAdminCycles(params: AdminListParams = {}) {
  return apiRequest<PageResult<MapCycle>>({
    url: `/api/v1/admin/cycles?${buildQuery({ ...params })}`,
    method: "GET",
  });
}

export function listAdminIslands(params: AdminListParams = {}) {
  return apiRequest<PageResult<MapIsland>>({
    url: `/api/v1/admin/islands?${buildQuery({ ...params })}`,
    method: "GET",
  });
}

export function listAdminPins(params: AdminPinListParams = {}) {
  return apiRequest<PageResult<MapPin & { moderationStatus?: string; rejectionReason?: string | null }>>({
    url: `/api/v1/admin/pins?${buildQuery({ ...params })}`,
    method: "GET",
  });
}
