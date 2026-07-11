"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  QrCode,
  Sparkles,
  Ticket,
  UserCheck,
  Users,
} from "lucide-react";
import { AppImage } from "@/shared/components/AppImage";
import { PixelQrCode } from "@/shared/components/PixelQrCode";
import type { Event, EventRegistration, EventRegistrationActionResult, Scholar } from "@/types/app";

interface EventsPageProps {
  events: Event[];
  currentUser: Scholar | null;
  onRegisterEvent: (eventId: string) => EventRegistrationActionResult;
  onRequestAuth: () => void;
}

interface ToastState {
  tone: "success" | "warning";
  title: string;
  description: string;
}

function formatCapacityLabel(event: Event) {
  return `${event.registrations.length}/${event.capacity} chỗ`;
}

function getRegistrationForUser(event: Event, currentUser: Scholar | null) {
  if (!currentUser) {
    return null;
  }

  return event.registrations.find((registration) => registration.scholarId === currentUser.id) ?? null;
}

function getEventStatusLabel(status: Event["status"]) {
  switch (status) {
    case "draft":
      return "bản nháp";
    case "registering":
      return "đang mở đăng ký";
    case "upcoming":
      return "sắp diễn ra";
    case "ended":
      return "đã kết thúc";
    default:
      return status;
  }
}

function getStatusBadge(status: Event["status"]) {
  switch (status) {
    case "draft":
      return "border-slate-200 bg-slate-100 text-slate-700";
    case "registering":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "upcoming":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "ended":
      return "border-gray-200 bg-gray-100 text-gray-700";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

function getAttendanceTone(registration: EventRegistration | null) {
  if (!registration) {
    return "border-slate-200 bg-slate-100 text-slate-700";
  }

  switch (registration.attendanceStatus) {
    case "ATTENDED":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "ABSENT":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "REGISTERED":
      return "border-amber-200 bg-amber-50 text-amber-700";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

function getAttendanceLabel(registration: EventRegistration | null) {
  if (!registration) {
    return "Chưa đăng ký";
  }

  switch (registration.attendanceStatus) {
    case "ATTENDED":
      return "Đã check-in";
    case "ABSENT":
      return "Vắng mặt";
    case "REGISTERED":
      return "Đã cấp vé";
    default:
      return "Chưa đăng ký";
  }
}

function toToast(result: EventRegistrationActionResult): ToastState {
  switch (result.status) {
    case "SUCCESS":
      return {
        tone: "success",
        title: "Đăng ký thành công",
        description: result.message,
      };
    case "AUTH_REQUIRED":
      return {
        tone: "warning",
        title: "Cần đăng nhập",
        description: result.message,
      };
    default:
      return {
        tone: "warning",
        title: "Chưa hoàn tất đăng ký",
        description: result.message,
      };
  }
}

export function EventsPage({ events, currentUser, onRegisterEvent, onRequestAuth }: EventsPageProps) {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId],
  );

  const totalRegistrations = useMemo(
    () => events.reduce((total, event) => total + event.registrations.length, 0),
    [events],
  );

  const totalAttendance = useMemo(
    () =>
      events.reduce(
        (total, event) =>
          total + event.registrations.filter((registration) => registration.attendanceStatus === "ATTENDED").length,
        0,
      ),
    [events],
  );

  const openRegistrationCount = useMemo(
    () => events.filter((event) => event.status === "registering").length,
    [events],
  );

  const handleRegister = (eventId: string) => {
    const result = onRegisterEvent(eventId);
    setToast(toToast(result));

    if (result.status === "AUTH_REQUIRED") {
      onRequestAuth();
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8" id="events_view_section">
      <AnimatePresence mode="wait">
        {!selectedEvent ? (
          <motion.div
            key="events-list"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            className="space-y-8"
          >
            <section className="overflow-hidden rounded-[34px] border border-emerald-100/70 bg-[linear-gradient(135deg,#fbf8ef_0%,#f4fbf6_45%,#ffffff_100%)] shadow-sm">
              <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 lg:p-8">
                <div className="space-y-4 lg:col-span-8">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-700 shadow-sm">
                    <Sparkles className="h-3.5 w-3.5" />
                    Giai đoạn 8 Sự kiện
                  </span>
                  <div className="space-y-3">
                    <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
                      Các sự kiện giúp cộng đồng học giả tiếp tục sôi động sau đại sự kiện
                    </h1>
                    <p className="max-w-3xl text-sm leading-relaxed text-gray-600 md:text-base">
                      Khám phá chương trình sắp tới, xem lịch trình chi tiết, đăng ký giữ chỗ và chuẩn bị vé sự kiện của bạn để check-in.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
                  <StatCard
                    label="Đang mở đăng ký"
                    value={openRegistrationCount}
                    helper="Sự kiện hiện đang nhận đăng ký học giả"
                    tone="bg-white text-gray-900"
                  />
                  <StatCard
                    label="Vé đã phát hành"
                    value={totalRegistrations}
                    helper="Tổng lượt đăng ký đã xác nhận"
                    tone="bg-[#014D2D] text-white"
                    helperTone="text-emerald-100"
                    labelTone="text-emerald-100"
                  />
                  <StatCard
                    label="Lượt điểm danh"
                    value={totalAttendance}
                    helper="Lượt tham dự đã được ban tổ chức ghi nhận"
                    tone="bg-amber-50 text-amber-950"
                    helperTone="text-amber-800"
                    labelTone="text-amber-600"
                  />
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => {
                const userRegistration = getRegistrationForUser(event, currentUser);
                const fillRate = event.capacity > 0 ? Math.min((event.registrations.length / event.capacity) * 100, 100) : 0;

                return (
                  <article
                    key={event.id}
                    className="group overflow-hidden rounded-[30px] border border-gray-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative h-52 overflow-hidden">
                      <AppImage
                        src={event.image}
                        alt={event.name}
                        fill
                        sizes="(min-width: 1280px) 33vw, (min-width: 1024px) 50vw, 100vw"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                      <div className="absolute left-5 top-5">
                        <span className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] ${getStatusBadge(event.status)}`}>
                          {getEventStatusLabel(event.status)}
                        </span>
                      </div>
                      {userRegistration && (
                        <div className="absolute bottom-5 right-5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#014D2D] shadow-sm">
                          Vé đã sẵn sàng
                        </div>
                      )}
                    </div>

                    <div className="space-y-5 p-6">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-700">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {event.date}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">
                            <Users className="h-3.5 w-3.5" />
                            {formatCapacityLabel(event)}
                          </span>
                        </div>
                        <h2 className="text-xl font-bold tracking-tight text-gray-900">{event.name}</h2>
                        <p className="text-sm leading-relaxed text-gray-600">{event.desc}</p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
                          <span>Mức lấp đầy</span>
                          <span>{Math.round(fillRate)}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[linear-gradient(90deg,#014D2D_0%,#10B981_100%)]"
                            style={{ width: `${fillRate}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-5">
                        <button
                          type="button"
                          onClick={() => setSelectedEventId(event.id)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                        >
                          Xem chi tiết
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRegister(event.id)}
                          disabled={event.status !== "registering" || Boolean(userRegistration)}
                          className={`inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition-colors ${
                            userRegistration
                              ? "bg-emerald-50 text-emerald-700"
                              : event.status === "registering"
                                ? "bg-[#014D2D] text-white hover:bg-[#0A5C36]"
                                : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          {userRegistration ? <CheckCircle2 className="h-4 w-4" /> : <Ticket className="h-4 w-4" />}
                          {userRegistration ? "Đã đăng ký" : "Đăng ký"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="event-detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <button
              type="button"
              onClick={() => setSelectedEventId(null)}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#014D2D] transition-colors hover:text-[#0A5C36]"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại danh sách sự kiện
            </button>

            <section className="overflow-hidden rounded-[32px] border border-gray-100 bg-white shadow-sm">
              <div className="relative h-[280px] overflow-hidden md:h-[400px]">
                <AppImage
                  src={selectedEvent.image}
                  alt={selectedEvent.name}
                  fill
                  sizes="100vw"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex flex-col gap-3 text-white md:flex-row md:items-end md:justify-between">
                  <div className="space-y-3">
                    <span className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] ${getStatusBadge(selectedEvent.status)}`}>
                      {getEventStatusLabel(selectedEvent.status)}
                    </span>
                    <h1 className="max-w-3xl text-2xl font-extrabold tracking-tight md:text-4xl">{selectedEvent.name}</h1>
                    <p className="max-w-2xl text-sm text-white/80 md:text-base">{selectedEvent.desc}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8 p-6 md:p-8 xl:grid-cols-12">
                <div className="space-y-6 xl:col-span-7">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <InfoCard title="Thời gian" value={selectedEvent.date} />
                    <InfoCard title="Địa điểm" value={selectedEvent.location} />
                    <InfoCard title="Sức chứa" value={formatCapacityLabel(selectedEvent)} />
                  </div>

                  <div className="rounded-[28px] border border-gray-100 bg-[linear-gradient(180deg,#ffffff_0%,#f7faf8_100%)] p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Lịch trình</p>
                        <h3 className="mt-2 text-lg font-bold tracking-tight text-gray-900">Diễn tiến chương trình</h3>
                      </div>
                      <Clock3 className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="mt-5 space-y-4">
                      {selectedEvent.agenda.map((item) => (
                        <div key={item.id} className="rounded-[24px] border border-gray-100 bg-white p-4 shadow-sm">
                          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <div>
                              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                                {item.startTime} - {item.endTime}
                              </p>
                              <h4 className="mt-2 text-base font-bold text-gray-900">{item.title}</h4>
                              <p className="mt-2 text-sm leading-relaxed text-gray-600">{item.description}</p>
                            </div>
                            {item.speaker && (
                              <span className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                                {item.speaker}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedEvent.speakers.length > 0 && (
                    <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm">
                      <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Diễn giả</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {selectedEvent.speakers.map((speaker) => (
                          <span
                            key={speaker}
                            className="inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
                          >
                            {speaker}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-6 xl:col-span-5">
                  <EventSidebar
                    currentUser={currentUser}
                    event={selectedEvent}
                    onRegister={handleRegister}
                  />
                </div>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className={`fixed bottom-6 right-6 z-50 max-w-sm rounded-[24px] border px-5 py-4 shadow-xl ${
              toast.tone === "success"
                ? "border-emerald-200 bg-white text-gray-900"
                : "border-amber-200 bg-white text-gray-900"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`rounded-2xl p-2 ${toast.tone === "success" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                {toast.tone === "success" ? <CheckCircle2 className="h-5 w-5" /> : <Ticket className="h-5 w-5" />}
              </div>
              <div>
                <p className="text-sm font-bold">{toast.title}</p>
                <p className="mt-1 text-sm text-gray-600">{toast.description}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: number;
  helper: string;
  tone: string;
  helperTone?: string;
  labelTone?: string;
}

function StatCard({ label, value, helper, tone, helperTone = "text-gray-500", labelTone = "text-gray-400" }: StatCardProps) {
  return (
    <div className={`rounded-[24px] border border-white/90 p-4 shadow-sm ${tone}`}>
      <p className={`text-[11px] font-bold uppercase tracking-[0.24em] ${labelTone}`}>{label}</p>
      <p className="mt-4 text-3xl font-extrabold tracking-tight">{value}</p>
      <p className={`mt-1 text-sm ${helperTone}`}>{helper}</p>
    </div>
  );
}

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">{title}</p>
      <p className="mt-3 text-sm font-semibold text-gray-900">{value}</p>
    </div>
  );
}

interface EventSidebarProps {
  event: Event;
  currentUser: Scholar | null;
  onRegister: (eventId: string) => void;
}

function EventSidebar({ event, currentUser, onRegister }: EventSidebarProps) {
  const registration = getRegistrationForUser(event, currentUser);
  const seatsLeft = Math.max(event.capacity - event.registrations.length, 0);
  const fillRate = event.capacity > 0 ? Math.min((event.registrations.length / event.capacity) * 100, 100) : 0;

  return (
    <div className="space-y-6 xl:sticky xl:top-24">
      <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Đăng ký</p>
            <h3 className="mt-2 text-lg font-bold tracking-tight text-gray-900">Tình trạng chỗ ngồi và vé</h3>
          </div>
          <Ticket className="h-5 w-5 text-emerald-600" />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <InfoMiniCard title="Chỗ còn lại" value={seatsLeft.toString()} />
          <InfoMiniCard title="Hạn đăng ký" value={new Date(event.registrationDeadline).toLocaleDateString()} />
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
            <span>Tiến độ lấp đầy</span>
            <span>{Math.round(fillRate)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#014D2D_0%,#10B981_100%)]"
              style={{ width: `${fillRate}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ${getAttendanceTone(registration)}`}>
            {getAttendanceLabel(registration)}
          </span>
          {registration?.checkedInAt && (
            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              Check-in lúc{" "}
              {new Date(registration.checkedInAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onRegister(event.id)}
          disabled={event.status !== "registering" || Boolean(registration)}
          className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition-colors ${
            registration
              ? "bg-emerald-50 text-emerald-700"
              : event.status === "registering"
                ? "bg-[#014D2D] text-white hover:bg-[#0A5C36]"
                : "bg-slate-100 text-slate-400"
          }`}
        >
          {registration ? <UserCheck className="h-4 w-4" /> : <Ticket className="h-4 w-4" />}
          {registration ? "Vé của bạn đang hiệu lực" : currentUser ? "Đăng ký sự kiện này" : "Đăng nhập để đăng ký"}
        </button>
      </div>

      {registration && (
        <div className="rounded-[28px] border border-gray-100 bg-[linear-gradient(180deg,#ffffff_0%,#f7faf8_100%)] p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Vé QR</p>
              <h3 className="mt-2 text-lg font-bold tracking-tight text-gray-900">Sẵn sàng để check-in tại sự kiện</h3>
            </div>
            <QrCode className="h-5 w-5 text-emerald-600" />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-[140px_minmax(0,1fr)]">
            <PixelQrCode code={registration.qrCode} className="rounded-[24px] border border-gray-200 bg-white p-3 shadow-sm" />
            <div className="space-y-4">
              <InfoMiniCard title="Mã vé" value={registration.qrCode} mono />
              <InfoMiniCard title="Trạng thái tham dự" value={getAttendanceLabel(registration)} />
            </div>
          </div>
        </div>
      )}

      <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Tóm tắt địa điểm</p>
        <div className="mt-4 space-y-3 text-sm text-gray-600">
          <div className="flex items-start gap-3 rounded-2xl bg-[#FAF9F6] px-4 py-3">
            <CalendarDays className="mt-0.5 h-4 w-4 text-emerald-700" />
            <div>
              <p className="font-semibold text-gray-900">Thời gian</p>
              <p>{event.date}</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl bg-[#FAF9F6] px-4 py-3">
            <MapPin className="mt-0.5 h-4 w-4 text-emerald-700" />
            <div>
              <p className="font-semibold text-gray-900">Địa điểm</p>
              <p>{event.location}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoMiniCard({ title, value, mono = false }: { title: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">{title}</p>
      <p className={`mt-2 ${mono ? "font-mono text-sm" : "text-sm"} font-semibold text-gray-900`}>{value}</p>
    </div>
  );
}
