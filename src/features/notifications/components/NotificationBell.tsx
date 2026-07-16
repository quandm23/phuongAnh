"use client";

import Link from "next/link";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  CheckCircle2,
  ExternalLink,
  Inbox,
  Info,
  Loader2,
  Sparkles,
} from "lucide-react";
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
import { panelPreset, scalePreset, slidePreset, withMotionDelay } from "@/lib/motion";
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
  INFO: "border-border bg-primary-soft text-primary",
  SUCCESS: "border-success/20 bg-success/10 text-success",
  WARNING: "border-warning/25 bg-warning/10 text-warning",
  ACTION: "border-primary/20 bg-info-soft text-primary",
};

const TYPE_ICON_CLASS: Record<NotificationResponse["type"], string> = {
  INFO: "bg-primary-soft text-primary",
  SUCCESS: "bg-success/10 text-success",
  WARNING: "bg-warning/10 text-warning",
  ACTION: "bg-info-soft text-primary",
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

function NotificationIcon({ type }: { type: NotificationResponse["type"] }) {
  if (type === "SUCCESS") {
    return <CheckCircle2 className="h-4 w-4" aria-hidden="true" />;
  }

  if (type === "WARNING") {
    return <AlertTriangle className="h-4 w-4" aria-hidden="true" />;
  }

  if (type === "ACTION") {
    return <Sparkles className="h-4 w-4" aria-hidden="true" />;
  }

  return <Info className="h-4 w-4" aria-hidden="true" />;
}

export function NotificationBell({ enabled }: NotificationBellProps) {
  const shouldReduceMotion = useReducedMotion();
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
  const groupedNotifications = useMemo(
    () => [
      {
        id: "unread",
        title: "Chưa đọc",
        description: "Cần bạn xem",
        items: notifications.filter((notification) => !notification.read),
      },
      {
        id: "read",
        title: "Đã đọc",
        description: "Cập nhật trước đó",
        items: notifications.filter((notification) => notification.read),
      },
    ].filter((group) => group.items.length > 0),
    [notifications],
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
          "relative h-11 w-11 cursor-pointer rounded-xl border border-transparent text-muted-foreground transition hover:border-border hover:bg-primary-soft hover:text-primary focus-visible:ring-ring/35",
          open && "border-border bg-primary-soft text-primary",
        )}
        aria-label="Mở trung tâm thông báo"
        title="Mở trung tâm thông báo"
        aria-expanded={open}
        aria-controls="notification-center"
      >
        {unreadCount > 0 ? (
          <BellRing className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Bell className="h-5 w-5" aria-hidden="true" />
        )}
        <AnimatePresence>
          {unreadCount > 0 && (
            <m.span
              {...(shouldReduceMotion ? {} : scalePreset)}
              className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-caption font-bold text-primary-foreground ring-2 ring-card"
            >
              <span className="sr-only">Số thông báo chưa đọc: </span>
              {unreadCount > 99 ? "99+" : unreadCount}
            </m.span>
          )}
        </AnimatePresence>
      </Button>

      <AnimatePresence>
        {open && (
          <m.div
            {...(shouldReduceMotion ? {} : panelPreset)}
            id="notification-center"
            role="dialog"
            aria-modal="false"
            aria-labelledby="notification-center-title"
            className="absolute right-0 top-[3.25rem] z-50 w-[min(94vw,460px)] overflow-hidden rounded-4xl border border-border bg-card shadow-card dark:border-border dark:bg-card"
          >
            <div className="border-b border-border bg-panel-gradient p-5 dark:border-border">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">Trung tâm thông báo</p>
                  <h2 id="notification-center-title" className="mt-1 text-h4 font-bold tracking-title text-foreground">
                    Cập nhật mới nhất
                  </h2>
                  <p className="mt-1 text-body-sm text-muted-foreground">
                    Theo dõi hoạt động mới nhất trong cộng đồng.
                  </p>
                </div>
                <Badge
                  variant="outline"
                  aria-live="polite"
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1 text-caption font-bold",
                    unreadCount > 0
                      ? "border-border bg-primary text-primary-foreground"
                      : "border-success/20 bg-success/10 text-success",
                  )}
                >
                  {unreadCount > 0 ? `${unreadCount} chưa đọc` : "Đã đọc hết"}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-3xl border border-border bg-card/75 p-3">
                  <p className="text-h3 font-bold tracking-title text-foreground">{unreadCount}</p>
                  <p className="mt-1 text-caption font-bold tracking-eyebrow text-muted-foreground">Chưa đọc</p>
                </div>
                <div className="rounded-3xl border border-border bg-card/75 p-3">
                  <p className="text-h3 font-bold tracking-title text-foreground">{notifications.length}</p>
                  <p className="mt-1 text-caption font-bold tracking-eyebrow text-muted-foreground">Tổng cập nhật</p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={unreadCount === 0 || markAllMutation.isPending}
                onClick={() => markAllMutation.mutate()}
                className="mt-4 h-11 w-full cursor-pointer rounded-xl border-border bg-card text-body-sm font-semibold text-primary hover:bg-primary-soft disabled:opacity-55 dark:bg-card"
              >
                {markAllMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCheck className="mr-2 h-4 w-4" aria-hidden="true" />
                )}
                Đánh dấu tất cả đã đọc
              </Button>
            </div>

            <div className="max-h-[min(70vh,560px)] overflow-y-auto bg-background p-3 dark:bg-background">
              {notificationsQuery.isLoading && (
                <div className="space-y-3 p-1">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="rounded-3xl border border-border bg-card p-4 dark:border-border dark:bg-card">
                      <div className="flex gap-3" aria-hidden="true">
                        <div className="h-11 w-11 animate-pulse rounded-2xl bg-primary-soft" />
                        <div className="flex-1 space-y-3">
                          <div className="flex gap-2">
                            <div className="h-5 w-20 animate-pulse rounded-full bg-primary-soft" />
                            <div className="h-5 w-16 animate-pulse rounded-full bg-primary-soft" />
                          </div>
                          <div className="h-4 w-4/5 animate-pulse rounded-full bg-primary-soft" />
                          <div className="h-3 w-full animate-pulse rounded-full bg-muted" />
                          <div className="h-3 w-2/3 animate-pulse rounded-full bg-muted" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {notificationsQuery.isError && (
                <div className="rounded-3xl border border-destructive/20 bg-destructive/10 p-5 text-body-sm font-semibold text-destructive">
                  Không thể tải thông báo. Vui lòng thử lại sau.
                </div>
              )}

              {!notificationsQuery.isLoading && notifications.length === 0 && (
                <m.div
                  {...(shouldReduceMotion ? {} : slidePreset)}
                  className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card p-6 text-center dark:border-border dark:bg-card"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <Inbox className="h-8 w-8" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-body font-bold text-foreground">Chưa có thông báo</p>
                  <p className="mt-2 max-w-xs text-body-sm leading-6 text-muted-foreground">
                    Khi có cập nhật quan trọng, lời nhắc sự kiện hoặc hoạt động mới, bạn sẽ thấy tại đây.
                  </p>
                </m.div>
              )}

              <div className="space-y-4" role="list" aria-label="Danh sách thông báo">
                {groupedNotifications.map((group) => (
                  <section key={group.id} aria-label={group.title} className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <div>
                        <h3 className="text-body-sm font-bold text-foreground">{group.title}</h3>
                        <p className="text-caption font-semibold text-muted-foreground">{group.description}</p>
                      </div>
                      <span className="rounded-full border border-border bg-card px-2.5 py-1 text-caption font-bold text-muted-foreground">
                        {group.items.length}
                      </span>
                    </div>

                    {group.items.map((notification, index) => (
                      <m.article
                        key={notification.id}
                        role="listitem"
                        {...(shouldReduceMotion ? {} : withMotionDelay(slidePreset, Math.min(index * 0.02, 0.12)))}
                        className={cn(
                          "relative overflow-hidden rounded-3xl border bg-card p-4 transition hover:border-primary/25 hover:shadow-card dark:bg-card",
                          notification.read ? "border-border opacity-85 dark:border-border" : "border-primary/20 shadow-xs dark:border-primary/40",
                        )}
                      >
                        {!notification.read && (
                          <span className="absolute right-4 top-4 h-2.5 w-2.5 rounded-full bg-primary shadow-glow" aria-hidden="true" />
                        )}

                        <div className="flex gap-3 pr-4">
                          <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", TYPE_ICON_CLASS[notification.type])}>
                            <NotificationIcon type={notification.type} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge className={cn("rounded-full px-2.5 py-0.5 text-caption font-bold", TYPE_CLASS[notification.type])} variant="outline">
                                {TYPE_LABEL[notification.type]}
                              </Badge>
                              <span className="text-caption font-semibold text-muted-foreground">
                                {formatNotificationTime(notification.createdAt)}
                              </span>
                              {!notification.read && (
                                <span className="rounded-full bg-primary px-2 py-0.5 text-caption font-bold uppercase tracking-eyebrow text-primary-foreground">
                                  Mới
                                </span>
                              )}
                            </div>

                            <h3 className={cn("mt-3 text-body-sm leading-snug text-foreground", notification.read ? "font-bold" : "font-bold")}>
                              {notification.title}
                            </h3>
                            <p className="mt-1 line-clamp-3 text-caption leading-relaxed text-muted-foreground">
                              {notification.message}
                            </p>

                            <div className="mt-4 flex items-center justify-between gap-2">
                              {notification.actionUrl ? (
                                <Button asChild variant="ghost" size="sm" className="h-9 rounded-xl px-2 text-caption font-semibold text-primary hover:bg-primary-soft">
                                  <Link href={notification.actionUrl}>
                                    Mở chi tiết
                                    <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
                                  </Link>
                                </Button>
                              ) : (
                                <span className="text-caption font-semibold text-muted-foreground">YOU BELONG</span>
                              )}

                              {!notification.read && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={markReadMutation.isPending}
                                  onClick={() => markReadMutation.mutate(notification.id)}
                                  className="h-10 cursor-pointer rounded-xl border-border px-4 text-caption font-semibold text-primary hover:bg-primary-soft"
                                >
                                  <Check className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                                  Đã đọc
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </m.article>
                    ))}
                  </section>
                ))}
              </div>

              {notificationsQuery.hasNextPage && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={notificationsQuery.isFetchingNextPage}
                  onClick={() => notificationsQuery.fetchNextPage()}
                  className="mt-3 h-11 w-full cursor-pointer rounded-xl border-border bg-card text-body-sm font-semibold text-primary hover:bg-primary-soft dark:bg-card"
                >
                  {notificationsQuery.isFetchingNextPage && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Tải thêm thông báo
                </Button>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
