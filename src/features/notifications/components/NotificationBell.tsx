"use client";

import { Bell, Check, CheckCheck, ExternalLink, Inbox, Loader2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  useInfiniteNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationStream,
  useUnreadNotificationCount,
} from "@/features/notifications/hooks/useNotificationQueries";
import { cn } from "@/lib/utils";
import type { NotificationResponse } from "@/services/notification/notificationService";

interface NotificationBellProps {
  enabled: boolean;
}

const TYPE_LABEL: Record<NotificationResponse["type"], string> = {
  INFO: "Thông tin",
  SUCCESS: "Thành công",
  WARNING: "Cần chú ý",
  ACTION: "Hành động",
};

const TYPE_CLASS: Record<NotificationResponse["type"], string> = {
  INFO: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200",
  SUCCESS:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
  WARNING:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200",
  ACTION:
    "border-primary/20 bg-primary/5 text-primary dark:border-primary/30 dark:bg-primary/10 dark:text-primary",
};

function formatNotificationTime(value: string | null) {
  if (!value) {
    return "Vừa xong";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function NotificationBell({ enabled }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const unreadCountQuery = useUnreadNotificationCount(enabled);
  const notificationsQuery = useInfiniteNotifications({ size: 8 }, enabled);
  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();

  useNotificationStream(enabled);

  const notifications = useMemo(
    () => notificationsQuery.data?.pages.flatMap((page) => page.content) ?? [],
    [notificationsQuery.data],
  );

  if (!enabled) {
    return null;
  }

  const unreadCount = unreadCountQuery.data?.unreadCount ?? 0;

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "relative cursor-pointer rounded-2xl border border-transparent text-muted-foreground hover:border-primary/15 hover:bg-primary/5 hover:text-primary",
          open && "border-primary/20 bg-primary/5 text-primary",
        )}
        aria-label="Mở bảng thông báo"
        title="Mở bảng thông báo"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 text-[10px] font-black text-secondary-foreground ring-2 ring-card">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[360px] overflow-hidden rounded-[28px] border border-border bg-card shadow-2xl shadow-slate-950/15 dark:shadow-black/35">
          <div className="border-b border-border bg-gradient-to-br from-emerald-50 to-white p-5 dark:from-emerald-950/30 dark:to-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.22em] text-muted-foreground">
                  Thông báo
                </p>
                <h2 className="mt-1 text-lg font-black text-foreground">Cập nhật mới nhất</h2>
              </div>
              <Badge variant={unreadCount > 0 ? "warning" : "success"}>
                {unreadCount > 0 ? `${unreadCount} chưa đọc` : "Đã đọc hết"}
              </Badge>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={unreadCount === 0 || markAllMutation.isPending}
              onClick={() => markAllMutation.mutate()}
              className="mt-4 h-9 w-full cursor-pointer rounded-2xl text-xs font-bold"
            >
              {markAllMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CheckCheck className="mr-2 h-4 w-4" />
              )}
              Đánh dấu tất cả đã đọc
            </Button>
          </div>

          <div className="max-h-[440px] overflow-y-auto p-3">
            {notificationsQuery.isLoading && (
              <div className="space-y-3 p-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-24 animate-pulse rounded-3xl bg-muted" />
                ))}
              </div>
            )}

            {notificationsQuery.isError && (
              <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-5 text-sm font-semibold text-destructive">
                Không thể tải thông báo. Vui lòng thử lại sau.
              </div>
            )}

            {!notificationsQuery.isLoading && notifications.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border p-8 text-center">
                <Inbox className="h-9 w-9 text-muted-foreground" />
                <p className="mt-3 text-sm font-bold text-foreground">Chưa có thông báo</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Các cập nhật quan trọng sẽ xuất hiện tại đây.
                </p>
              </div>
            )}

            <div className="space-y-2">
              {notifications.map((notification) => (
                <article
                  key={notification.id}
                  className={cn(
                    "rounded-3xl border p-4 transition-colors",
                    notification.read
                      ? "border-border bg-background/60"
                      : "border-primary/20 bg-primary/[0.04]",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <Badge className={TYPE_CLASS[notification.type]} variant="outline">
                      {TYPE_LABEL[notification.type]}
                    </Badge>
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {formatNotificationTime(notification.createdAt)}
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-black leading-snug text-foreground">
                    {notification.title}
                  </h3>
                  <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                    {notification.message}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    {notification.actionUrl ? (
                      <Button asChild variant="ghost" size="sm" className="h-8 rounded-xl px-2 text-xs">
                        <Link href={notification.actionUrl}>
                          Mở chi tiết
                          <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">YOU BELONG</span>
                    )}

                    {!notification.read && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={markReadMutation.isPending}
                        onClick={() => markReadMutation.mutate(notification.id)}
                        className="h-8 cursor-pointer rounded-xl px-2 text-xs"
                      >
                        <Check className="mr-1.5 h-3.5 w-3.5" />
                        Đã đọc
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {notificationsQuery.hasNextPage && (
              <Button
                type="button"
                variant="outline"
                disabled={notificationsQuery.isFetchingNextPage}
                onClick={() => notificationsQuery.fetchNextPage()}
                className="mt-3 h-10 w-full cursor-pointer rounded-2xl text-xs font-bold"
              >
                {notificationsQuery.isFetchingNextPage && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Tải thêm thông báo
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
