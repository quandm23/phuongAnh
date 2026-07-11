"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  approveScholar,
  listAdminCycles,
  listAdminIslands,
  listAdminPins,
  listAdminScholars,
  rejectScholar,
  type AdminListParams,
  type AdminPinListParams,
  type AdminScholarListParams,
} from "@/services/admin/adminService";

export const adminQueryKeys = {
  all: ["admin"] as const,
  scholars: (params: AdminScholarListParams) => [...adminQueryKeys.all, "scholars", params] as const,
  cycles: (params: AdminListParams) => [...adminQueryKeys.all, "cycles", params] as const,
  islands: (params: AdminListParams) => [...adminQueryKeys.all, "islands", params] as const,
  pins: (params: AdminPinListParams) => [...adminQueryKeys.all, "pins", params] as const,
};

export function useAdminScholars(params: AdminScholarListParams = {}) {
  return useQuery({ queryKey: adminQueryKeys.scholars(params), queryFn: () => listAdminScholars(params) });
}

export function useAdminCycles(params: AdminListParams = {}) {
  return useQuery({ queryKey: adminQueryKeys.cycles(params), queryFn: () => listAdminCycles(params) });
}

export function useAdminIslands(params: AdminListParams = {}) {
  return useQuery({ queryKey: adminQueryKeys.islands(params), queryFn: () => listAdminIslands(params) });
}

export function useAdminPins(params: AdminPinListParams = {}) {
  return useQuery({ queryKey: adminQueryKeys.pins(params), queryFn: () => listAdminPins(params) });
}

export function useApproveScholar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (scholarId: string) => approveScholar(scholarId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminQueryKeys.all }),
  });
}

export function useRejectScholar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ scholarId, reason }: { scholarId: string; reason?: string }) =>
      rejectScholar(scholarId, reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminQueryKeys.all }),
  });
}
