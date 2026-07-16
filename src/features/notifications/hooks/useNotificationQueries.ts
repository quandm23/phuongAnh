"use client";

import { useEffect } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { keepPreviousPageData, queryGcTime, queryStaleTime } from "@/config/queryPolicy";
import {
  getUnreadNotificationCount,
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  subscribeToNotificationStream,
  type NotificationListParams,
  type NotificationUnreadCountResponse,
} from "@/services/notification/notificationService";

export const notificationQueryKeys = {
  all: ["notifications"] as const,
  list: (params: NotificationListParams) => [...notificationQueryKeys.all, "list", params] as const,
  infinite: (params: Omit<NotificationListParams, "page">) =>
    [...notificationQueryKeys.all, "infinite", params] as const,
  unreadCount: () => [...notificationQueryKeys.all, "unread-count"] as const,
};

export function useMyNotifications(params: NotificationListParams = {}) {
  return useQuery({
    queryKey: notificationQueryKeys.list(params),
    queryFn: () => listMyNotifications(params),
    placeholderData: keepPreviousPageData,
    staleTime: queryStaleTime.realtime,
    gcTime: queryGcTime.short,
  });
}

export function useInfiniteNotifications(params: Omit<NotificationListParams, "page"> = {}, enabled = true) {
  return useInfiniteQuery({
    queryKey: notificationQueryKeys.infinite(params),
    queryFn: ({ pageParam }) => listMyNotifications({ ...params, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.page + 1;
      return nextPage < lastPage.totalPages ? nextPage : undefined;
    },
    enabled,
    staleTime: queryStaleTime.realtime,
    gcTime: queryGcTime.short,
  });
}

export function useUnreadNotificationCount(enabled = true) {
  return useQuery({
    queryKey: notificationQueryKeys.unreadCount(),
    queryFn: getUnreadNotificationCount,
    enabled,
    staleTime: queryStaleTime.realtime,
    gcTime: queryGcTime.short,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) => markNotificationRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...notificationQueryKeys.all, "list"] });
      queryClient.invalidateQueries({ queryKey: [...notificationQueryKeys.all, "infinite"] });
      queryClient.invalidateQueries({ queryKey: notificationQueryKeys.unreadCount() });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: (response) => {
      queryClient.setQueryData<NotificationUnreadCountResponse>(
        notificationQueryKeys.unreadCount(),
        response,
      );
      queryClient.invalidateQueries({ queryKey: [...notificationQueryKeys.all, "list"] });
      queryClient.invalidateQueries({ queryKey: [...notificationQueryKeys.all, "infinite"] });
    },
  });
}

export function useNotificationStream(enabled: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const controller = new AbortController();

    subscribeToNotificationStream((event) => {
      if (event.event === "connected") {
        queryClient.setQueryData<NotificationUnreadCountResponse>(
          notificationQueryKeys.unreadCount(),
          event.data,
        );
        return;
      }

      toast(event.data.title, {
        description: event.data.message,
        action: event.data.actionUrl
          ? {
              label: "Mở",
              onClick: () => window.open(event.data.actionUrl ?? "/", "_self"),
            }
          : undefined,
      });
      queryClient.invalidateQueries({ queryKey: [...notificationQueryKeys.all, "list"] });
      queryClient.invalidateQueries({ queryKey: [...notificationQueryKeys.all, "infinite"] });
      queryClient.invalidateQueries({ queryKey: notificationQueryKeys.unreadCount() });
    }, controller.signal).catch((error) => {
      if (!controller.signal.aborted) {
        console.warn("Notification SSE disconnected", error);
      }
    });

    return () => controller.abort();
  }, [enabled, queryClient]);
}
