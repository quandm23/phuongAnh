"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryGcTime, queryStaleTime } from "@/config/queryPolicy";
import {
  createMyPin,
  listMapCycles,
  listMapIslands,
  listMapPins,
  listMapProvinces,
  type MapPinListParams,
} from "@/services/map/mapService";
import type { PinDraft } from "@/types/app";

export const mapQueryKeys = {
  all: ["map"] as const,
  provinces: () => [...mapQueryKeys.all, "provinces"] as const,
  islands: () => [...mapQueryKeys.all, "islands"] as const,
  cycles: () => [...mapQueryKeys.all, "cycles"] as const,
  pins: (params: MapPinListParams) => [...mapQueryKeys.all, "pins", params] as const,
};

export function useMapProvinces() {
  return useQuery({
    queryKey: mapQueryKeys.provinces(),
    queryFn: listMapProvinces,
    staleTime: queryStaleTime.masterData,
    gcTime: queryGcTime.masterData,
  });
}

export function useMapIslands() {
  return useQuery({
    queryKey: mapQueryKeys.islands(),
    queryFn: listMapIslands,
    staleTime: queryStaleTime.masterData,
    gcTime: queryGcTime.masterData,
  });
}

export function useMapCycles() {
  return useQuery({
    queryKey: mapQueryKeys.cycles(),
    queryFn: listMapCycles,
    staleTime: queryStaleTime.long,
    gcTime: queryGcTime.long,
  });
}

export function useInfiniteMapPins(params: MapPinListParams = {}) {
  return useInfiniteQuery({
    queryKey: mapQueryKeys.pins(params),
    queryFn: ({ pageParam }) => listMapPins({ ...params, page: pageParam }),
    initialPageParam: 0,
    staleTime: queryStaleTime.medium,
    gcTime: queryGcTime.medium,
    getNextPageParam: (lastPage) =>
      lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined,
  });
}

export function useCreateMyPin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PinDraft) => createMyPin(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...mapQueryKeys.all, "pins"] });
    },
  });
}
