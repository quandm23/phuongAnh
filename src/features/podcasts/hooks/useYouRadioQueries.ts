"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keepPreviousPageData, queryGcTime, queryStaleTime } from "@/config/queryPolicy";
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
  return useQuery({
    queryKey: youRadioQueryKeys.categories(),
    queryFn: listYouRadioCategories,
    staleTime: queryStaleTime.masterData,
    gcTime: queryGcTime.masterData,
  });
}

export function useYouRadioEpisodes(params: YouRadioEpisodeListParams = {}) {
  return useQuery({
    queryKey: youRadioQueryKeys.episodes(params),
    queryFn: () => listYouRadioEpisodes(params),
    placeholderData: keepPreviousPageData,
    staleTime: queryStaleTime.medium,
    gcTime: queryGcTime.medium,
  });
}

export function useFeaturedYouRadioEpisodes(limit = 6) {
  return useQuery({
    queryKey: youRadioQueryKeys.featured(limit),
    queryFn: () => listFeaturedYouRadioEpisodes(limit),
    staleTime: queryStaleTime.medium,
    gcTime: queryGcTime.medium,
  });
}

export function useYouRadioEpisode(slug: string | null) {
  return useQuery({
    queryKey: slug ? youRadioQueryKeys.detail(slug) : [...youRadioQueryKeys.all, "detail", "empty"],
    queryFn: () => getYouRadioEpisode(slug ?? ""),
    enabled: Boolean(slug),
    staleTime: queryStaleTime.medium,
    gcTime: queryGcTime.medium,
  });
}

export function useMyYouRadioHistory() {
  return useQuery({
    queryKey: youRadioQueryKeys.history(),
    queryFn: () => listMyYouRadioHistory(),
    staleTime: queryStaleTime.short,
    gcTime: queryGcTime.short,
  });
}

export function useSaveYouRadioWatchProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ episodeId, payload }: { episodeId: string; payload: YouRadioWatchProgressRequest }) => saveYouRadioWatchProgress(episodeId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.history() }),
  });
}

export function useAdminYouRadioCategories(params: YouRadioCategoryListParams = {}) {
  return useQuery({
    queryKey: youRadioQueryKeys.adminCategories(params),
    queryFn: () => listAdminYouRadioCategories(params),
    placeholderData: keepPreviousPageData,
    staleTime: queryStaleTime.short,
    gcTime: queryGcTime.medium,
  });
}

export function useAdminYouRadioEpisodes(params: YouRadioEpisodeListParams = {}) {
  return useQuery({
    queryKey: youRadioQueryKeys.adminEpisodes(params),
    queryFn: () => listAdminYouRadioEpisodes(params),
    placeholderData: keepPreviousPageData,
    staleTime: queryStaleTime.short,
    gcTime: queryGcTime.medium,
  });
}

function invalidateYouRadioCategories(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: youRadioQueryKeys.categories() });
  queryClient.invalidateQueries({ queryKey: [...youRadioQueryKeys.all, "admin", "categories"] });
}

function invalidateYouRadioEpisodes(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: [...youRadioQueryKeys.all, "episodes"] });
  queryClient.invalidateQueries({ queryKey: [...youRadioQueryKeys.all, "featured"] });
  queryClient.invalidateQueries({ queryKey: [...youRadioQueryKeys.all, "admin", "episodes"] });
}

export function useCreateAdminYouRadioCategory() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (payload: YouRadioCategoryRequest) => createAdminYouRadioCategory(payload), onSuccess: () => invalidateYouRadioCategories(queryClient) });
}

export function useUpdateAdminYouRadioCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ categoryId, payload }: { categoryId: string; payload: YouRadioCategoryRequest }) => updateAdminYouRadioCategory(categoryId, payload),
    onSuccess: () => invalidateYouRadioCategories(queryClient),
  });
}

export function useDeleteAdminYouRadioCategory() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (categoryId: string) => deleteAdminYouRadioCategory(categoryId), onSuccess: () => invalidateYouRadioCategories(queryClient) });
}

export function useCreateAdminYouRadioEpisode() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (payload: YouRadioEpisodeRequest) => createAdminYouRadioEpisode(payload), onSuccess: () => invalidateYouRadioEpisodes(queryClient) });
}

export function useUpdateAdminYouRadioEpisode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ episodeId, payload }: { episodeId: string; payload: YouRadioEpisodeRequest }) => updateAdminYouRadioEpisode(episodeId, payload),
    onSuccess: (episode) => {
      invalidateYouRadioEpisodes(queryClient);
      queryClient.setQueryData(youRadioQueryKeys.detail(episode.slug), episode);
    },
  });
}

export function useUpdateAdminYouRadioEpisodeStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ episodeId, status }: { episodeId: string; status: YouRadioEpisodeStatus }) => updateAdminYouRadioEpisodeStatus(episodeId, status),
    onSuccess: (episode) => {
      invalidateYouRadioEpisodes(queryClient);
      queryClient.setQueryData(youRadioQueryKeys.detail(episode.slug), episode);
    },
  });
}

export function useDeleteAdminYouRadioEpisode() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (episodeId: string) => deleteAdminYouRadioEpisode(episodeId), onSuccess: () => invalidateYouRadioEpisodes(queryClient) });
}
