import { apiRequest } from "@/services/api/apiClient";
import type {
  PageResult,
  YouRadioCategory,
  YouRadioCategoryListParams,
  YouRadioCategoryRequest,
  YouRadioEpisode,
  YouRadioEpisodeListParams,
  YouRadioEpisodeRequest,
  YouRadioEpisodeStatus,
  YouRadioWatchHistory,
  YouRadioWatchProgressRequest,
} from "@/types/youRadio";

function buildEpisodeQuery(params: YouRadioEpisodeListParams = {}) {
  const searchParams = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 12),
    sort: params.sort ?? "publishedAt",
    direction: params.direction ?? "DESC",
  });

  if (params.keyword?.trim()) {
    searchParams.set("keyword", params.keyword.trim());
  }

  if (params.category?.trim()) {
    searchParams.set("category", params.category.trim());
  }

  if (params.status && params.status !== "ALL") {
    searchParams.set("status", params.status);
  }

  return searchParams.toString();
}

function buildCategoryQuery(params: YouRadioCategoryListParams = {}) {
  const searchParams = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 100),
    sort: params.sort ?? "displayOrder",
    direction: params.direction ?? "ASC",
  });

  if (params.keyword?.trim()) {
    searchParams.set("keyword", params.keyword.trim());
  }

  return searchParams.toString();
}

export function listYouRadioCategories() {
  return apiRequest<YouRadioCategory[]>({ url: "/api/v1/you-radio/categories", method: "GET" });
}

export function listYouRadioEpisodes(params?: YouRadioEpisodeListParams) {
  return apiRequest<PageResult<YouRadioEpisode>>({ url: `/api/v1/you-radio/episodes?${buildEpisodeQuery(params)}`, method: "GET" });
}

export function listFeaturedYouRadioEpisodes(limit = 6) {
  return apiRequest<YouRadioEpisode[]>({ url: `/api/v1/you-radio/featured?limit=${limit}`, method: "GET" });
}

export function getYouRadioEpisode(slug: string) {
  return apiRequest<YouRadioEpisode>({ url: `/api/v1/you-radio/episodes/${slug}`, method: "GET" });
}

export function saveYouRadioWatchProgress(episodeId: string, payload: YouRadioWatchProgressRequest) {
  return apiRequest<YouRadioWatchHistory>({ url: `/api/v1/you-radio/episodes/${episodeId}/watch-progress`, method: "POST", data: payload });
}

export function listMyYouRadioHistory(page = 0, size = 10) {
  return apiRequest<PageResult<YouRadioWatchHistory>>({ url: `/api/v1/you-radio/history?page=${page}&size=${size}`, method: "GET" });
}

export function listAdminYouRadioCategories(params?: YouRadioCategoryListParams) {
  return apiRequest<PageResult<YouRadioCategory>>({ url: `/api/v1/admin/you-radio/categories?${buildCategoryQuery(params)}`, method: "GET" });
}

export function createAdminYouRadioCategory(payload: YouRadioCategoryRequest) {
  return apiRequest<YouRadioCategory>({ url: "/api/v1/admin/you-radio/categories", method: "POST", data: payload });
}

export function updateAdminYouRadioCategory(categoryId: string, payload: YouRadioCategoryRequest) {
  return apiRequest<YouRadioCategory>({ url: `/api/v1/admin/you-radio/categories/${categoryId}`, method: "PUT", data: payload });
}

export function deleteAdminYouRadioCategory(categoryId: string) {
  return apiRequest<void>({ url: `/api/v1/admin/you-radio/categories/${categoryId}`, method: "DELETE" });
}

export function listAdminYouRadioEpisodes(params?: YouRadioEpisodeListParams) {
  return apiRequest<PageResult<YouRadioEpisode>>({
    url: `/api/v1/admin/you-radio/episodes?${buildEpisodeQuery({ sort: "createdAt", direction: "DESC", ...params })}`,
    method: "GET",
  });
}

export function createAdminYouRadioEpisode(payload: YouRadioEpisodeRequest) {
  return apiRequest<YouRadioEpisode>({ url: "/api/v1/admin/you-radio/episodes", method: "POST", data: payload });
}

export function updateAdminYouRadioEpisode(episodeId: string, payload: YouRadioEpisodeRequest) {
  return apiRequest<YouRadioEpisode>({ url: `/api/v1/admin/you-radio/episodes/${episodeId}`, method: "PUT", data: payload });
}

export function updateAdminYouRadioEpisodeStatus(episodeId: string, status: YouRadioEpisodeStatus) {
  return apiRequest<YouRadioEpisode>({ url: `/api/v1/admin/you-radio/episodes/${episodeId}/status`, method: "PATCH", data: { status } });
}

export function deleteAdminYouRadioEpisode(episodeId: string) {
  return apiRequest<void>({ url: `/api/v1/admin/you-radio/episodes/${episodeId}`, method: "DELETE" });
}
