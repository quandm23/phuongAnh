"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { m } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ImageIcon,
  MapPin,
  Mic2,
  QrCode,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppImage } from "@/shared/components/AppImage";
import { PixelQrCode } from "@/shared/components/PixelQrCode";
import { slidePreset, staggerContainerVariants, staggerItemVariants } from "@/lib/motion";
import { ApiClientError, getStoredAuthSession } from "@/services/auth/authService";
import {
  useCancelEventRegistration,
  useEventDetail,
  useEvents,
  useRegisterForEvent,
} from "@/features/events/hooks/useEventQueries";
import type { EventResponse, EventStatus } from "@/types/event";

const STATUS_LABEL: Record<EventStatus, string> = {
  DRAFT: "B?n nháp",
  REGISTRATION_OPEN: "Ðang m? dang ký",
  UPCOMING: "S?p di?n ra",
  ONGOING: "Ðang di?n ra",
  ENDED: "Ðã k?t thúc",
  CANCELLED: "Ðã h?y",
};

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "short",
  }).format(new Date(value));
}

function getStatusTone(status: EventStatus) {
  if (status === "REGISTRATION_OPEN" || status === "ONGOING") {
    return "border-border bg-primary-soft text-primary";
  }

  if (status === "UPCOMING") {
    return "border-border bg-primary-soft text-primary";
  }

  if (status === "CANCELLED") {
    return "border-destructive/25 bg-destructive/10 text-destructive";
  }

  return "border-border bg-card text-muted-foreground";
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message === "Network Error") {
    return "Chua k?t n?i du?c máy ch?. Vui lòng ki?m tra backend ho?c th? l?i sau.";
  }

  return error instanceof Error ? error.message : "Ðã có l?i x?y ra.";
}

function getFillRate(event: EventResponse) {
  if (event.capacity <= 0) {
    return 0;
  }

  return Math.min((event.registeredCount / event.capacity) * 100, 100);
}

function AuthRequiredState() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-2xl items-center justify-center px-6 py-16">
      <Card className="rounded-3xl border-border bg-card/92 text-center shadow-card">
        <CardHeader>
          <CardTitle className="text-h3 font-bold text-foreground">
            C?n dang nh?p d? xem s? ki?n
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-body-sm leading-relaxed text-muted-foreground">
            S? ki?n k?t n?i tr?c ti?p v?i h? so h?c gi? d? dang ký, c?p vé QR
            và h? tr? di?m danh.
          </p>
          <Button asChild className="rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active">
            <Link href="/auth/login?redirect=/events">Ðang nh?p</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function EventListApiPage() {
  const { data, isLoading, error } = useEvents({ size: 24 });
  const events = data?.content ?? [];
  const openingCount = events.filter((event) => event.registrationOpen).length;
  const issuedTickets = events.reduce((total, event) => total + event.registeredCount, 0);

  if (error instanceof ApiClientError && error.status === 401) {
    return <AuthRequiredState />;
  }

  return (
    <main className="bg-background px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1320px] space-y-6">
        <m.section
          {...slidePreset}
          className="overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-xs md:p-7"
        >
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
            <div className="max-w-3xl space-y-4">
              <Badge className="border-border bg-primary-soft px-3 py-1 text-xs font-semibold text-primary shadow-none">
                <Sparkles className="mr-1.5 h-3 w-3" aria-hidden="true" />
                S? ki?n YOU BELONG
              </Badge>
              <div>
                <h1 className="max-w-4xl text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-4xl">
                  Nh?ng di?m h?n giúp c?ng d?ng h?c gi? ti?p t?c l?n lên.
                </h1>
                <p className="mt-3 max-w-2xl text-body-sm leading-6 text-muted-foreground">
                  Xem l?ch trình, dang ký gi? ch?, nh?n vé QR và luu l?i nh?ng
                  kho?nh kh?c sau m?i ho?t d?ng.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <Metric label="S? ki?n" value={data?.totalElements ?? 0} />
              <Metric label="Ðang m?" value={openingCount} />
              <Metric label="Vé QR" value={issuedTickets} />
            </div>
          </div>
        </m.section>

        {isLoading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-96 animate-pulse rounded-4xl bg-primary-soft" />
            ))}
          </div>
        ) : error ? (
          <Card className="rounded-2xl border-destructive/20 bg-destructive/10 shadow-xs">
            <CardContent className="p-4 text-body-sm font-semibold text-destructive">
              {getErrorMessage(error)}
            </CardContent>
          </Card>
        ) : (
          <m.div
            initial="hidden"
            animate="visible"
            variants={staggerContainerVariants}
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
          >
            {events.map((event) => (
              <m.div
                key={event.id}
                variants={staggerItemVariants}
              >
                <EventCard event={event} />
              </m.div>
            ))}
          </m.div>
        )}
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-background px-3 py-3 shadow-xs">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-h4 font-semibold text-primary">{value}</p>
    </div>
  );
}

function EventCard({ event }: { event: EventResponse }) {
  const fillRate = getFillRate(event);

  return (
    <Card className="group h-full overflow-hidden rounded-4xl border-border bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-card">
      <div className="relative h-56 overflow-hidden bg-primary-soft">
        {event.coverImageUrl ? (
          <AppImage
            src={event.coverImageUrl}
            alt={event.title}
            fill
            sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-primary">
            <ImageIcon className="h-12 w-12" aria-hidden="true" />
          </div>
        )}
        <div className="absolute inset-0 bg-image-scrim" />
        <Badge className={`absolute left-5 top-5 rounded-full border shadow-none ${getStatusTone(event.status)}`}>
          {STATUS_LABEL[event.status]}
        </Badge>
        {event.registeredByCurrentUser && (
          <div className="absolute bottom-5 right-5 rounded-full bg-card/90 px-3 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary shadow-sm">
            Vé dã s?n sàng
          </div>
        )}
      </div>

      <CardContent className="flex h-[calc(100%-14rem)] flex-col space-y-5 p-6">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 text-caption font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-soft px-3 py-1.5 text-primary">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {formatShortDate(event.startAt)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-primary">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {event.registeredCount}/{event.capacity}
            </span>
          </div>
          <h2 className="text-h4 font-bold tracking-title text-foreground">{event.title}</h2>
          <p className="line-clamp-3 text-body-sm leading-relaxed text-muted-foreground">{event.description}</p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-caption font-semibold text-muted-foreground">
            <span>M?c l?p d?y</span>
            <span>{Math.round(fillRate)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${fillRate}%` }}
            />
          </div>
        </div>

        <div className="mt-auto grid gap-2 border-t border-border pt-5">
          <div className="grid gap-2 text-body-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-primary" aria-hidden="true" />
              {formatDateTime(event.startAt)}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
              {event.locationName}
            </span>
          </div>
          <Button asChild className="mt-2 w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active">
            <Link href={`/events/${event.id}`}>
              Xem chi ti?t
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function EventDetailApiPage({ eventId }: { eventId: string }) {
  const router = useRouter();
  const { data: event, isLoading, error } = useEventDetail(eventId);
  const registerMutation = useRegisterForEvent();
  const cancelMutation = useCancelEventRegistration();

  const handleRegister = async () => {
    try {
      await registerMutation.mutateAsync(eventId);
      toast.success("Ðang ký s? ki?n thành công. Vé QR dã s?n sàng.");
    } catch (mutationError) {
      if (mutationError instanceof ApiClientError && mutationError.status === 401) {
        router.push(`/auth/login?redirect=/events/${eventId}`);
        return;
      }
      toast.error(getErrorMessage(mutationError));
    }
  };

  const handleCancel = async () => {
    try {
      await cancelMutation.mutateAsync(eventId);
      toast.success("Ðã h?y dang ký s? ki?n.");
    } catch (mutationError) {
      toast.error(getErrorMessage(mutationError));
    }
  };

  if (error instanceof ApiClientError && error.status === 401) {
    return <AuthRequiredState />;
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-[520px] animate-pulse rounded-hero bg-primary-soft" />
      </div>
    );
  }

  if (error || !event) {
    return <div className="mx-auto max-w-3xl px-4 py-10 text-body-sm text-destructive">{getErrorMessage(error)}</div>;
  }

  const session = getStoredAuthSession();
  const canAct = Boolean(session);
  const fillRate = getFillRate(event);

  return (
    <main className="bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1480px] space-y-6">
        <Button variant="ghost" onClick={() => router.push("/events")} className="rounded-xl text-primary hover:bg-primary-soft hover:text-primary-hover">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay l?i danh sách
        </Button>

        <section className="overflow-hidden rounded-hero border border-border bg-card shadow-card">
          <div className="relative min-h-[380px] overflow-hidden bg-primary-soft md:min-h-[480px]">
            {event.coverImageUrl ? (
              <AppImage
                src={event.coverImageUrl}
                alt={event.title}
                fill
                priority
                fetchPriority="high"
                sizes="100vw"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-primary">
                <ImageIcon className="h-16 w-16" aria-hidden="true" />
              </div>
            )}
            <div className="absolute inset-0 bg-image-scrim-strong" />
            <div className="absolute bottom-6 left-6 right-6 grid gap-6 text-primary-foreground lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
              <div className="space-y-4">
                <Badge className={`rounded-full border shadow-none ${getStatusTone(event.status)}`}>
                  {STATUS_LABEL[event.status]}
                </Badge>
                <h1 className="max-w-4xl text-h2 font-bold tracking-title md:text-display">{event.title}</h1>
                <p className="max-w-3xl text-body-sm leading-relaxed text-primary-foreground/82 md:text-body">{event.description}</p>
              </div>
              <div className="rounded-3xl border border-card/20 bg-card/14 p-4 backdrop-blur-md">
                <p className="text-caption font-bold uppercase tracking-eyebrow text-primary-foreground/75">Ðang ký</p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-h2 font-bold">{event.registeredCount}/{event.capacity}</p>
                  <p className="text-body-sm font-semibold text-primary-foreground/80">{Math.round(fillRate)}%</p>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-card/20">
                  <div className="h-full rounded-full bg-card" style={{ width: `${fillRate}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-8 p-6 md:p-6 xl:grid-cols-[minmax(0,1fr)_390px]">
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <InfoCard icon={<CalendarDays className="h-5 w-5" />} title="Th?i gian" value={formatDateTime(event.startAt)} />
                <InfoCard icon={<MapPin className="h-5 w-5" />} title="Ð?a di?m" value={event.locationName} />
                <InfoCard icon={<Ticket className="h-5 w-5" />} title="S?c ch?a" value={`${event.registeredCount}/${event.capacity}`} />
              </div>

              <Card className="rounded-4xl border-border bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-h4 font-bold text-foreground">
                    <Clock3 className="h-5 w-5 text-primary" aria-hidden="true" />
                    Timeline chuong trình
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {event.agenda.length === 0 ? (
                    <EmptyPanel>L?ch trình s? du?c c?p nh?t s?m.</EmptyPanel>
                  ) : (
                    event.agenda.map((item, index) => (
                      <div key={item.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-primary-soft text-body-sm font-bold text-primary">
                            {index + 1}
                          </span>
                          {index < event.agenda.length - 1 && <span className="mt-2 h-full min-h-8 w-px bg-border" />}
                        </div>
                        <div className="flex-1 rounded-2xl border border-border bg-background p-4">
                          <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">
                            {formatDateTime(item.startAt)} - {formatDateTime(item.endAt)}
                          </p>
                          <h3 className="mt-2 font-bold text-foreground">{item.title}</h3>
                          {item.description && <p className="mt-1 text-body-sm leading-relaxed text-muted-foreground">{item.description}</p>}
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {event.speakers.length > 0 && (
                <Card className="rounded-4xl border-border bg-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground">
                      <Mic2 className="h-5 w-5 text-primary" aria-hidden="true" />
                      Di?n gi?
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-3 md:grid-cols-2">
                    {event.speakers.map((speaker) => (
                      <div key={speaker.id} className="rounded-2xl border border-border bg-background p-4">
                        <p className="font-bold text-foreground">{speaker.fullName}</p>
                        <p className="mt-1 text-body-sm text-muted-foreground">{[speaker.title, speaker.organization].filter(Boolean).join(" - ")}</p>
                        {speaker.bio && <p className="mt-3 line-clamp-3 text-body-sm leading-relaxed text-muted-foreground">{speaker.bio}</p>}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              <Card className="rounded-4xl border-border bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <ImageIcon className="h-5 w-5 text-primary" aria-hidden="true" />
                    Gallery s? ki?n
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {event.gallery.length === 0 ? (
                    <EmptyPanel>Hình ?nh s? ki?n s? du?c c?p nh?t sau.</EmptyPanel>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-3">
                      {event.gallery.map((item) => (
                        <figure key={item.id} className="group overflow-hidden rounded-2xl border border-border bg-background">
                          <AppImage src={item.imageUrl} alt={item.altText ?? event.title} width={520} height={390} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          {item.caption && <figcaption className="p-3 text-caption font-medium text-muted-foreground">{item.caption}</figcaption>}
                        </figure>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
              <Card className="rounded-4xl border-border bg-background">
                <CardHeader>
                  <CardTitle className="text-foreground">Ðang ký tham gia</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    <Metric label="Còn l?i" value={event.remainingCapacity} />
                    <Metric label="Ðã dang ký" value={event.registeredCount} />
                  </div>
                  <p className="text-body-sm text-muted-foreground">H?n dang ký: {formatDateTime(event.registrationDeadline)}</p>
                  {event.registeredByCurrentUser ? (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-border bg-primary-soft p-4 text-primary">
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                        <p className="mt-2 text-body-sm font-bold">B?n dã dang ký s? ki?n này.</p>
                        <p className="mt-1 text-caption font-semibold text-primary/80">
                          Vé QR s? du?c dùng t?i c?ng check-in.
                        </p>
                      </div>
                      <Button variant="outline" className="w-full rounded-xl border-border text-primary hover:bg-primary-soft" onClick={handleCancel} disabled={cancelMutation.isPending}>
                        H?y dang ký
                      </Button>
                    </div>
                  ) : (
                    <Button className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active" onClick={handleRegister} disabled={!event.registrationOpen || !canAct || registerMutation.isPending}>
                      {event.registrationOpen ? "Ðang ký gi? ch?" : "Ðang ký dã dóng"}
                    </Button>
                  )}
                  <div className="rounded-2xl border border-dashed border-border bg-card p-4 text-center">
                    <QrCode className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
                    <p className="mt-2 text-caption text-muted-foreground">Vé QR s? du?c c?p sau khi dang ký và dùng cho check-in t?i s? ki?n.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-4xl border-border bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <QrCode className="h-5 w-5 text-primary" aria-hidden="true" />
                    Quy trình di?m danh
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    ["Ðang ký", "Gi? ch? b?ng tài kho?n h?c gi?."],
                    ["Nh?n vé QR", "Vé dùng d? xác minh t?i s? ki?n."],
                    ["Check-in", "Ban t? ch?c quét QR d? ghi nh?n tham d?."],
                  ].map(([title, description], index) => (
                    <div key={title} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-caption font-bold text-primary">
                          {index + 1}
                        </span>
                        {index < 2 && <span className="mt-2 h-8 w-px bg-border" />}
                      </div>
                      <div>
                        <p className="text-body-sm font-bold text-foreground">{title}</p>
                        <p className="mt-1 text-caption leading-relaxed text-muted-foreground">{description}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}

function InfoCard({ icon, title, value }: { icon: ReactNode; title: string; value: string }) {
  return (
    <Card className="rounded-2xl border-border bg-background">
      <CardContent className="flex gap-3 p-4">
        <div className="text-primary">{icon}</div>
        <div>
          <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">{title}</p>
          <p className="mt-1 text-body-sm font-semibold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyPanel({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-background px-4 py-8 text-center text-body-sm font-medium text-muted-foreground">
      {children}
    </div>
  );
}

export function RegistrationTicketPreview({ qrToken }: { qrToken: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <PixelQrCode code={qrToken} className="mx-auto rounded-2xl border border-border p-2" />
      <p className="mt-3 break-all text-center font-mono text-caption text-muted-foreground">{qrToken}</p>
    </div>
  );
}
