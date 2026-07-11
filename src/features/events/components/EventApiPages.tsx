"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { CalendarDays, CheckCircle2, Clock3, ImageIcon, MapPin, QrCode, Ticket, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppImage } from "@/shared/components/AppImage";
import { PixelQrCode } from "@/shared/components/PixelQrCode";
import { ApiClientError, getStoredAuthSession } from "@/services/auth/authService";
import {
  useCancelEventRegistration,
  useEventDetail,
  useEvents,
  useRegisterForEvent,
} from "@/features/events/hooks/useEventQueries";
import type { EventResponse, EventStatus } from "@/types/event";

const STATUS_LABEL: Record<EventStatus, string> = {
  DRAFT: "Ban nhap",
  REGISTRATION_OPEN: "Dang mo dang ky",
  UPCOMING: "Sap dien ra",
  ONGOING: "Dang dien ra",
  ENDED: "Da ket thuc",
  CANCELLED: "Da huy",
};

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function statusVariant(status: EventStatus) {
  if (status === "REGISTRATION_OPEN" || status === "ONGOING") {
    return "success" as const;
  }
  if (status === "UPCOMING") {
    return "warning" as const;
  }
  return "muted" as const;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Da co loi xay ra.";
}

function AuthRequiredState() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-2xl items-center justify-center px-6 py-16">
      <Card className="rounded-[28px] border-emerald-100 bg-white/90 text-center shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-extrabold text-gray-950">Can dang nhap de xem su kien</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-sm leading-relaxed text-gray-500">
            Event Module hien ket noi truc tiep backend va yeu cau tai khoan hoc gia da xac thuc.
          </p>
          <Button asChild className="rounded-2xl bg-[#014D2D]">
            <Link href="/auth/login?redirect=/events">Dang nhap</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function EventListApiPage() {
  const { data, isLoading, error } = useEvents({ size: 24 });

  if (error instanceof ApiClientError && error.status === 401) {
    return <AuthRequiredState />;
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <section className="overflow-hidden rounded-[34px] border border-emerald-100 bg-[radial-gradient(circle_at_top_left,#ecfdf5_0%,#fffaf0_42%,#ffffff_100%)] p-6 shadow-sm md:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <Badge variant="success" className="rounded-full px-3 py-1 uppercase tracking-[0.22em]">
              YOU BELONG Events
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-950 md:text-5xl">
              Nhung diem hen giu cong dong hoc gia tiep tuc song dong
            </h1>
            <p className="text-sm leading-relaxed text-gray-600 md:text-base">
              Xem lich trinh, dang ky giu cho, nhan ve QR va tham gia cac hoat dong sau Big Event.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Metric label="Su kien" value={data?.totalElements ?? 0} />
            <Metric label="Dang mo" value={data?.content.filter((event) => event.registrationOpen).length ?? 0} />
            <Metric label="Ve da cap" value={data?.content.reduce((total, event) => total + event.registeredCount, 0) ?? 0} />
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-80 animate-pulse rounded-[28px] bg-emerald-50/70" />
          ))}
        </div>
      ) : error ? (
        <Card className="rounded-[28px] border-rose-100 bg-rose-50">
          <CardContent className="p-6 text-sm font-semibold text-rose-700">{getErrorMessage(error)}</CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data?.content.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      )}
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[22px] border border-white/80 bg-white/80 px-4 py-3 shadow-sm">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">{label}</p>
      <p className="mt-2 text-2xl font-extrabold text-gray-950">{value}</p>
    </div>
  );
}

function EventCard({ event }: { event: EventResponse }) {
  return (
    <Card className="group overflow-hidden rounded-[30px] border-gray-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-52 overflow-hidden bg-emerald-950">
        {event.coverImageUrl ? (
          <AppImage src={event.coverImageUrl} alt={event.title} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-emerald-100">
            <ImageIcon className="h-12 w-12" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
        <Badge variant={statusVariant(event.status)} className="absolute left-5 top-5 rounded-full">
          {STATUS_LABEL[event.status]}
        </Badge>
      </div>
      <CardContent className="space-y-5 p-6">
        <div className="space-y-3">
          <h2 className="text-xl font-extrabold tracking-tight text-gray-950">{event.title}</h2>
          <p className="line-clamp-3 text-sm leading-relaxed text-gray-600">{event.description}</p>
        </div>
        <div className="grid gap-2 text-sm text-gray-600">
          <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-emerald-700" />{formatDateTime(event.startAt)}</span>
          <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-emerald-700" />{event.locationName}</span>
          <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-emerald-700" />{event.registeredCount}/{event.capacity} dang ky</span>
        </div>
        <Button asChild className="w-full rounded-2xl bg-[#014D2D]">
          <Link href={`/events/${event.id}`}>Xem chi tiet va dang ky</Link>
        </Button>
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
      toast.success("Dang ky su kien thanh cong. Ve QR da san sang.");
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
      toast.success("Da huy dang ky su kien.");
    } catch (mutationError) {
      toast.error(getErrorMessage(mutationError));
    }
  };

  if (error instanceof ApiClientError && error.status === 401) {
    return <AuthRequiredState />;
  }

  if (isLoading) {
    return <div className="mx-auto max-w-6xl px-4 py-10"><div className="h-[520px] animate-pulse rounded-[34px] bg-emerald-50" /></div>;
  }

  if (error || !event) {
    return <div className="mx-auto max-w-3xl px-4 py-10 text-sm text-rose-700">{getErrorMessage(error)}</div>;
  }

  const session = getStoredAuthSession();
  const canAct = Boolean(session);

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <Button variant="ghost" onClick={() => router.push("/events")} className="rounded-2xl">
        Quay lai danh sach
      </Button>
      <section className="overflow-hidden rounded-[34px] border border-gray-100 bg-white shadow-sm">
        <div className="relative h-[300px] overflow-hidden bg-emerald-950 md:h-[430px]">
          {event.coverImageUrl && <AppImage src={event.coverImageUrl} alt={event.title} fill sizes="100vw" className="h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 space-y-4 text-white">
            <Badge variant={statusVariant(event.status)}>{STATUS_LABEL[event.status]}</Badge>
            <h1 className="max-w-4xl text-3xl font-extrabold tracking-tight md:text-5xl">{event.title}</h1>
            <p className="max-w-3xl text-sm leading-relaxed text-white/80 md:text-base">{event.description}</p>
          </div>
        </div>

        <div className="grid gap-8 p-6 md:p-8 xl:grid-cols-[minmax(0,1fr)_390px]">
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <InfoCard icon={<CalendarDays className="h-5 w-5" />} title="Thoi gian" value={formatDateTime(event.startAt)} />
              <InfoCard icon={<MapPin className="h-5 w-5" />} title="Dia diem" value={event.locationName} />
              <InfoCard icon={<Ticket className="h-5 w-5" />} title="Suc chua" value={`${event.registeredCount}/${event.capacity}`} />
            </div>

            <Card className="rounded-[28px] border-gray-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl font-extrabold">
                  <Clock3 className="h-5 w-5 text-emerald-700" /> Agenda
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {event.agenda.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                      {formatDateTime(item.startAt)} - {formatDateTime(item.endAt)}
                    </p>
                    <h3 className="mt-2 font-bold text-gray-950">{item.title}</h3>
                    {item.description && <p className="mt-1 text-sm text-gray-600">{item.description}</p>}
                  </div>
                ))}
              </CardContent>
            </Card>

            {event.speakers.length > 0 && (
              <Card className="rounded-[28px] border-gray-100">
                <CardHeader><CardTitle>Dien gia</CardTitle></CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-2">
                  {event.speakers.map((speaker) => (
                    <div key={speaker.id} className="rounded-2xl border border-gray-100 bg-white p-4">
                      <p className="font-bold text-gray-950">{speaker.fullName}</p>
                      <p className="text-sm text-gray-500">{[speaker.title, speaker.organization].filter(Boolean).join(" - ")}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {event.gallery.length > 0 && (
              <Card className="rounded-[28px] border-gray-100">
                <CardHeader><CardTitle>Thu vien su kien</CardTitle></CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-3">
                  {event.gallery.map((item) => (
                    <AppImage key={item.id} src={item.imageUrl} alt={item.altText ?? event.title} width={480} height={360} className="aspect-[4/3] w-full rounded-2xl object-cover" />
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
            <Card className="rounded-[28px] border-emerald-100 bg-[linear-gradient(180deg,#ffffff_0%,#f1fbf5_100%)]">
              <CardHeader>
                <CardTitle>Dang ky tham gia</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <Metric label="Con lai" value={event.remainingCapacity} />
                  <Metric label="Da dang ky" value={event.registeredCount} />
                </div>
                <p className="text-sm text-gray-600">Han dang ky: {formatDateTime(event.registrationDeadline)}</p>
                {event.registeredByCurrentUser ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-emerald-200 bg-white p-4 text-emerald-800">
                      <CheckCircle2 className="h-5 w-5" />
                      <p className="mt-2 text-sm font-bold">Ban da dang ky su kien nay.</p>
                    </div>
                    <Button variant="outline" className="w-full rounded-2xl" onClick={handleCancel} disabled={cancelMutation.isPending}>
                      Huy dang ky
                    </Button>
                  </div>
                ) : (
                  <Button className="w-full rounded-2xl bg-[#014D2D]" onClick={handleRegister} disabled={!event.registrationOpen || !canAct || registerMutation.isPending}>
                    {event.registrationOpen ? "Dang ky giu cho" : "Dang ky da dong"}
                  </Button>
                )}
                <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-4 text-center">
                  <QrCode className="mx-auto h-8 w-8 text-emerald-700" />
                  <p className="mt-2 text-xs text-gray-500">QR ticket se hien trong response dang ky va khu vuc admin check-in.</p>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </section>
    </main>
  );
}

function InfoCard({ icon, title, value }: { icon: ReactNode; title: string; value: string }) {
  return (
    <Card className="rounded-[24px] border-gray-100 bg-[#FAF9F6]">
      <CardContent className="flex gap-3 p-4">
        <div className="text-emerald-700">{icon}</div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">{title}</p>
          <p className="mt-1 text-sm font-semibold text-gray-950">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function RegistrationTicketPreview({ qrToken }: { qrToken: string }) {
  return (
    <div className="rounded-[24px] border border-emerald-100 bg-white p-4">
      <PixelQrCode code={qrToken} className="mx-auto rounded-2xl border border-gray-100 p-2" />
      <p className="mt-3 break-all text-center font-mono text-xs text-gray-500">{qrToken}</p>
    </div>
  );
}
