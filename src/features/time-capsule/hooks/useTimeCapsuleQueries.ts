"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryGcTime, queryStaleTime } from "@/config/queryPolicy";
import {
  cancelTimeCapsule,
  createTimeCapsule,
  listMyTimeCapsules,
  type TimeCapsuleCreateRequest,
} from "@/services/time-capsule/timeCapsuleService";

export const timeCapsuleQueryKeys = {
  all: ["time-capsules"] as const,
  mine: () => [...timeCapsuleQueryKeys.all, "mine"] as const,
};

export function useMyTimeCapsules() {
  return useQuery({
    queryKey: timeCapsuleQueryKeys.mine(),
    queryFn: listMyTimeCapsules,
    staleTime: queryStaleTime.medium,
    gcTime: queryGcTime.medium,
  });
}

export function useCreateTimeCapsule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TimeCapsuleCreateRequest) => createTimeCapsule(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: timeCapsuleQueryKeys.all }),
  });
}

export function useCancelTimeCapsule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelTimeCapsule(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: timeCapsuleQueryKeys.all }),
  });
}
