"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keepPreviousPageData, queryGcTime, queryStaleTime } from "@/config/queryPolicy";
import {
  addEventGalleryItem,
  cancelEventRegistration,
  checkInEventQr,
  createEvent,
  deleteEvent,
  deleteEventGalleryItem,
  type EventListParams,
  getEvent,
  listEventAttendance,
  listEventRegistrations,
  listEvents,
  registerForEvent,
  updateEvent,
} from "@/services/events/eventService";
import type { EventGalleryItemRequest, EventUpsertRequest } from "@/types/event";

export const eventQueryKeys = {
  all: ["events"] as const,
  list: (params: EventListParams) => [...eventQueryKeys.all, "list", params] as const,
  detail: (eventId: string) => [...eventQueryKeys.all, "detail", eventId] as const,
  registrations: (eventId: string) => [...eventQueryKeys.all, "registrations", eventId] as const,
  attendance: (eventId: string) => [...eventQueryKeys.all, "attendance", eventId] as const,
};

export function useEvents(params: EventListParams = {}) {
  return useQuery({
    queryKey: eventQueryKeys.list(params),
    queryFn: () => listEvents(params),
    placeholderData: keepPreviousPageData,
    staleTime: queryStaleTime.medium,
    gcTime: queryGcTime.medium,
  });
}

export function useEventDetail(eventId: string | null) {
  return useQuery({
    queryKey: eventId ? eventQueryKeys.detail(eventId) : [...eventQueryKeys.all, "detail", "empty"],
    queryFn: () => getEvent(eventId ?? ""),
    enabled: Boolean(eventId),
    staleTime: queryStaleTime.medium,
    gcTime: queryGcTime.medium,
  });
}

export function useEventRegistrations(eventId: string | null) {
  return useQuery({
    queryKey: eventId ? eventQueryKeys.registrations(eventId) : [...eventQueryKeys.all, "registrations", "empty"],
    queryFn: () => listEventRegistrations(eventId ?? ""),
    enabled: Boolean(eventId),
    staleTime: queryStaleTime.short,
    gcTime: queryGcTime.short,
  });
}

export function useEventAttendance(eventId: string | null) {
  return useQuery({
    queryKey: eventId ? eventQueryKeys.attendance(eventId) : [...eventQueryKeys.all, "attendance", "empty"],
    queryFn: () => listEventAttendance(eventId ?? ""),
    enabled: Boolean(eventId),
    staleTime: queryStaleTime.short,
    gcTime: queryGcTime.short,
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EventUpsertRequest) => createEvent(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [...eventQueryKeys.all, "list"] }),
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, payload }: { eventId: string; payload: EventUpsertRequest }) => updateEvent(eventId, payload),
    onSuccess: (event) => {
      queryClient.invalidateQueries({ queryKey: [...eventQueryKeys.all, "list"] });
      queryClient.setQueryData(eventQueryKeys.detail(event.id), event);
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (eventId: string) => deleteEvent(eventId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [...eventQueryKeys.all, "list"] }),
  });
}

export function useRegisterForEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (eventId: string) => registerForEvent(eventId),
    onSuccess: (registration) => {
      queryClient.invalidateQueries({ queryKey: [...eventQueryKeys.all, "list"] });
      queryClient.invalidateQueries({ queryKey: eventQueryKeys.detail(registration.eventId) });
      queryClient.invalidateQueries({ queryKey: eventQueryKeys.registrations(registration.eventId) });
    },
  });
}

export function useCancelEventRegistration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (eventId: string) => cancelEventRegistration(eventId),
    onSuccess: (registration) => {
      queryClient.invalidateQueries({ queryKey: [...eventQueryKeys.all, "list"] });
      queryClient.invalidateQueries({ queryKey: eventQueryKeys.detail(registration.eventId) });
      queryClient.invalidateQueries({ queryKey: eventQueryKeys.registrations(registration.eventId) });
    },
  });
}

export function useCheckInEventQr() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ qrToken, note }: { qrToken: string; note?: string }) => checkInEventQr(qrToken, note),
    onSuccess: (attendance) => {
      queryClient.invalidateQueries({ queryKey: [...eventQueryKeys.all, "list"] });
      queryClient.invalidateQueries({ queryKey: eventQueryKeys.detail(attendance.eventId) });
      queryClient.invalidateQueries({ queryKey: eventQueryKeys.registrations(attendance.eventId) });
      queryClient.invalidateQueries({ queryKey: eventQueryKeys.attendance(attendance.eventId) });
    },
  });
}

export function useAddEventGalleryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, payload }: { eventId: string; payload: EventGalleryItemRequest }) => addEventGalleryItem(eventId, payload),
    onSuccess: (_item, variables) => {
      queryClient.invalidateQueries({ queryKey: [...eventQueryKeys.all, "list"] });
      queryClient.invalidateQueries({ queryKey: eventQueryKeys.detail(variables.eventId) });
    },
  });
}

export function useDeleteEventGalleryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => deleteEventGalleryItem(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...eventQueryKeys.all, "list"] });
      queryClient.invalidateQueries({ queryKey: [...eventQueryKeys.all, "detail"] });
    },
  });
}
