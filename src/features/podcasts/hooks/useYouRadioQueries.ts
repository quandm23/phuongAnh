"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminYouRadioCategory,
  createAdminYouRadioEpisode,
  deleteAdminYouRadioCategory,
  deleteAdminYouRadioEpisode,
  getYouRadioEpisode,
  listAdminYouRadioCategories,
  listAdminYouRadioEpisodes,
  listFeaturedYouRadioEpisodes,
  listMyYouRadioHistory,
  listYouRadioCategories,
  listYouRadioEpisodes,
  saveYouRadioWatchProgress,
  updateAdminYouRadioCategory,
  updateAdminYouRadioEpisode,
  updateAdminYouRadioEpisodeStatus,
} from "@/services/you-radio/youRadioService";
import type {
  YouRadioCategoryListParams,
  YouRadioCategoryRequest,
  YouRadioEpisodeListParams,
  YouRadioEpisodeRequest,
  YouRadioEpisodeStatus,
  YouRadioWatchProgressRequest,
} from "@/types/youRadio";

export const youRadioQueryKeys = {
  all: ["you-radio"] as const,
  categories: () => [...youRadioQueryKeys.all, "categories"] as const,
  episodes: (params: YouRadioEpisodeListParams) => [...youRadioQueryKeys.all, "episodes", params] as const,
  featured: (limit: number) => [...youRadioQueryKeys.all, "featured", limit] as const,
  detail: (slug: string) => [...youRadioQueryKeys.all, "detail", slug] as const,
  history: () => [...youRadioQueryKeys.all, "history"] as const,
  adminCategories: (params: YouRadioCategoryListParams) => [...youRadioQueryKeys.all, "admin", "categories", params] as const,
  adminEpisodes: (params: YouRadioEpisodeListParams) => [...youRadioQueryKeys.all, "admin", "episodes", params] as const,
};

export function useYouRadioCategories() {
  return useQuery({ queryKey: youRadioQueryKeys.categories(), queryFn: listYouRadioCategories });
}

export function useYouRadioEpisodes(params: YouRadioEpisodeListParams = {}) {
  return useQuery({ queryKey: youRadioQueryKeys.episodes(params), queryFn: () => listYouRadioEpisodes(params) });
}

export function useFeaturedYouRadioEpisodes(limit = 6) {
  return useQuery({ queryKey: youRadioQueryKeys.featured(limit), queryFn: () => listFeaturedYouRadioEpisodes(limit) });
}

export function useYouRadioEpisode(slug: string | null) {
  return useQuery({
    queryKey: slug ? youRadioQueryKeys.detail(slug) : [...youRadioQueryKeys.all, "detail", "empty"],
    queryFn: () => getYouRadioEpisode(slug ?? ""),
    enabled: Boolean(slug),
  });
}

export function useMyYouRadioHistory() {
  return useQuery({ queryKey: youRadioQueryKeys.history(), queryFn: () => listMyYouRadioHistory() });
}

export function useSaveYouRadioWatchProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ episodeId, payload }: { episodeId: string; payload: YouRadioWatchProgressRequest }) => saveYouRadioWatchProgress(episodeId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.history() }),
  });
}

export function useAdminYouRadioCategories(params: YouRadioCategoryListParams = {}) {
  return useQuery({ queryKey: youRadioQueryKeys.adminCategories(params), queryFn: () => listAdminYouRadioCategories(params) });
}

export function useAdminYouRadioEpisodes(params: YouRadioEpisodeListParams = {}) {
  return useQuery({ queryKey: youRadioQueryKeys.adminEpisodes(params), queryFn: () => listAdminYouRadioEpisodes(params) });
}

export function useCreateAdminYouRadioCategory() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (payload: YouRadioCategoryRequest) => createAdminYouRadioCategory(payload), onSuccess: () => queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.all }) });
}

export function useUpdateAdminYouRadioCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ categoryId, payload }: { categoryId: string; payload: YouRadioCategoryRequest }) => updateAdminYouRadioCategory(categoryId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.all }),
  });
}

export function useDeleteAdminYouRadioCategory() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (categoryId: string) => deleteAdminYouRadioCategory(categoryId), onSuccess: () => queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.all }) });
}

export function useCreateAdminYouRadioEpisode() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (payload: YouRadioEpisodeRequest) => createAdminYouRadioEpisode(payload), onSuccess: () => queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.all }) });
}

export function useUpdateAdminYouRadioEpisode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ episodeId, payload }: { episodeId: string; payload: YouRadioEpisodeRequest }) => updateAdminYouRadioEpisode(episodeId, payload),
    onSuccess: (episode) => {
      queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.all });
      queryClient.setQueryData(youRadioQueryKeys.detail(episode.slug), episode);
    },
  });
}

export function useUpdateAdminYouRadioEpisodeStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ episodeId, status }: { episodeId: string; status: YouRadioEpisodeStatus }) => updateAdminYouRadioEpisodeStatus(episodeId, status),
    onSuccess: (episode) => {
      queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.all });
      queryClient.setQueryData(youRadioQueryKeys.detail(episode.slug), episode);
    },
  });
}

export function useDeleteAdminYouRadioEpisode() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (episodeId: string) => deleteAdminYouRadioEpisode(episodeId), onSuccess: () => queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.all }) });
}
