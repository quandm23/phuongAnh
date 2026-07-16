"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keepPreviousPageData, queryGcTime, queryStaleTime } from "@/config/queryPolicy";
import {
  approveAdminPin,
  approveScholar,
  type AdminCycleRequest,
  type AdminIslandRequest,
  listAdminCycles,
  listAdminIslands,
  listAdminPins,
  listAdminScholars,
  rejectAdminPin,
  rejectScholar,
  type AdminListParams,
  type AdminPinListParams,
  type AdminScholarListParams,
  updateAdminCycle,
  updateAdminIsland,
} from "@/services/admin/adminService";
import type { MapCycle, MapIsland, MapPin } from "@/types/app";
import type { PageResult } from "@/types/event";

export const adminQueryKeys = {
  all: ["admin"] as const,
  scholars: (params: AdminScholarListParams) => [...adminQueryKeys.all, "scholars", params] as const,
  cycles: (params: AdminListParams) => [...adminQueryKeys.all, "cycles", params] as const,
  islands: (params: AdminListParams) => [...adminQueryKeys.all, "islands", params] as const,
  pins: (params: AdminPinListParams) => [...adminQueryKeys.all, "pins", params] as const,
};

export function useAdminScholars(params: AdminScholarListParams = {}) {
  return useQuery({
    queryKey: adminQueryKeys.scholars(params),
    queryFn: () => listAdminScholars(params),
    placeholderData: keepPreviousPageData,
    staleTime: queryStaleTime.short,
    gcTime: queryGcTime.medium,
  });
}

export function useAdminCycles(params: AdminListParams = {}) {
  return useQuery({
    queryKey: adminQueryKeys.cycles(params),
    queryFn: () => listAdminCycles(params),
    placeholderData: keepPreviousPageData,
    staleTime: queryStaleTime.long,
    gcTime: queryGcTime.long,
  });
}

export function useAdminIslands(params: AdminListParams = {}) {
  return useQuery({
    queryKey: adminQueryKeys.islands(params),
    queryFn: () => listAdminIslands(params),
    placeholderData: keepPreviousPageData,
    staleTime: queryStaleTime.long,
    gcTime: queryGcTime.long,
  });
}

export function useAdminPins(params: AdminPinListParams = {}) {
  return useQuery({
    queryKey: adminQueryKeys.pins(params),
    queryFn: () => listAdminPins(params),
    placeholderData: keepPreviousPageData,
    staleTime: queryStaleTime.short,
    gcTime: queryGcTime.medium,
  });
}

function updatePagedItem<T extends { id: string }>(page: PageResult<T> | undefined, itemId: string, updater: (item: T) => T) {
  if (!page) {
    return page;
  }

  return {
    ...page,
    content: page.content.map((item) => (item.id === itemId ? updater(item) : item)),
  };
}

export function useApproveScholar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (scholarId: string) => approveScholar(scholarId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [...adminQueryKeys.all, "scholars"] }),
  });
}

export function useRejectScholar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ scholarId, reason }: { scholarId: string; reason?: string }) =>
      rejectScholar(scholarId, reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [...adminQueryKeys.all, "scholars"] }),
  });
}

export function useUpdateAdminCycle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cycleId, payload }: { cycleId: string; payload: AdminCycleRequest }) => updateAdminCycle(cycleId, payload),
    onMutate: async ({ cycleId, payload }) => {
      await queryClient.cancelQueries({ queryKey: [...adminQueryKeys.all, "cycles"] });
      const previous = queryClient.getQueriesData<PageResult<MapCycle>>({ queryKey: [...adminQueryKeys.all, "cycles"] });
      queryClient.setQueriesData<PageResult<MapCycle>>({ queryKey: [...adminQueryKeys.all, "cycles"] }, (page) =>
        updatePagedItem(page, cycleId, (cycle) => ({ ...cycle, ...payload })),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...adminQueryKeys.all, "cycles"] }),
  });
}

export function useUpdateAdminIsland() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ islandId, payload }: { islandId: string; payload: AdminIslandRequest }) => updateAdminIsland(islandId, payload),
    onMutate: async ({ islandId, payload }) => {
      await queryClient.cancelQueries({ queryKey: [...adminQueryKeys.all, "islands"] });
      const previous = queryClient.getQueriesData<PageResult<MapIsland>>({ queryKey: [...adminQueryKeys.all, "islands"] });
      queryClient.setQueriesData<PageResult<MapIsland>>({ queryKey: [...adminQueryKeys.all, "islands"] }, (page) =>
        updatePagedItem(page, islandId, (island) => ({ ...island, ...payload, description: payload.description ?? "" })),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...adminQueryKeys.all, "islands"] }),
  });
}

export function useApproveAdminPin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pinId, reason }: { pinId: string; reason?: string }) => approveAdminPin(pinId, reason),
    onMutate: async ({ pinId }) => {
      await queryClient.cancelQueries({ queryKey: [...adminQueryKeys.all, "pins"] });
      const previous = queryClient.getQueriesData<PageResult<MapPin & { moderationStatus?: string; rejectionReason?: string | null }>>({ queryKey: [...adminQueryKeys.all, "pins"] });
      queryClient.setQueriesData<PageResult<MapPin & { moderationStatus?: string; rejectionReason?: string | null }>>({ queryKey: [...adminQueryKeys.all, "pins"] }, (page) =>
        updatePagedItem(page, pinId, (pin) => ({ ...pin, moderationStatus: "APPROVED", rejectionReason: null })),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...adminQueryKeys.all, "pins"] }),
  });
}

export function useRejectAdminPin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pinId, reason }: { pinId: string; reason?: string }) => rejectAdminPin(pinId, reason),
    onMutate: async ({ pinId, reason }) => {
      await queryClient.cancelQueries({ queryKey: [...adminQueryKeys.all, "pins"] });
      const previous = queryClient.getQueriesData<PageResult<MapPin & { moderationStatus?: string; rejectionReason?: string | null }>>({ queryKey: [...adminQueryKeys.all, "pins"] });
      queryClient.setQueriesData<PageResult<MapPin & { moderationStatus?: string; rejectionReason?: string | null }>>({ queryKey: [...adminQueryKeys.all, "pins"] }, (page) =>
        updatePagedItem(page, pinId, (pin) => ({ ...pin, moderationStatus: "REJECTED", rejectionReason: reason ?? "Từ chối từ trang quản trị" })),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...adminQueryKeys.all, "pins"] }),
  });
}
