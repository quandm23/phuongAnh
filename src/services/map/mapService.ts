import { apiRequest } from "@/services/api/apiClient";
import type { MapCycle, MapIsland, MapPin, MapProvince, PinDraft } from "@/types/app";
import type { PageResult } from "@/types/event";

export interface MapPinListParams {
  page?: number;
  size?: number;
  sort?: string;
  direction?: "ASC" | "DESC";
  cycleId?: string;
  provinceId?: string;
  islandId?: string;
  keyword?: string;
  verifiedOnly?: boolean;
}

function buildQuery(params: MapPinListParams = {}) {
  const searchParams = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 30),
    sort: params.sort ?? "createdAt",
    direction: params.direction ?? "DESC",
  });

  Object.entries({
    cycleId: params.cycleId,
    provinceId: params.provinceId,
    islandId: params.islandId,
    keyword: params.keyword?.trim(),
    verifiedOnly: params.verifiedOnly === undefined ? undefined : String(params.verifiedOnly),
  }).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  return searchParams.toString();
}

export function listMapProvinces() {
  return apiRequest<MapProvince[]>({ url: "/api/v1/map/provinces", method: "GET" });
}

export function listMapIslands() {
  return apiRequest<MapIsland[]>({ url: "/api/v1/map/islands", method: "GET" });
}

export function listMapCycles() {
  return apiRequest<MapCycle[]>({ url: "/api/v1/map/cycles", method: "GET" });
}

export function listMapPins(params?: MapPinListParams) {
  return apiRequest<PageResult<MapPin>>({
    url: `/api/v1/map/pins?${buildQuery(params)}`,
    method: "GET",
  });
}

export function createMyPin(payload: PinDraft) {
  return apiRequest<MapPin>({
    url: "/api/v1/pins",
    method: "POST",
    data: {
      provinceId: payload.provinceId,
      islandId: payload.islandId,
      cycleId: payload.cycleId,
      note: payload.note,
      positionX: payload.positionX,
      positionY: payload.positionY,
    },
  });
}
