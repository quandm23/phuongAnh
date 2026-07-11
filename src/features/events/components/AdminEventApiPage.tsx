"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, QrCode, Save, Search, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AdminAccessGuard } from "@/features/admin/components/AdminAccessGuard";
import {
  useCheckInEventQr,
  useCreateEvent,
  useDeleteEvent,
  useEventAttendance,
  useEventRegistrations,
  useEvents,
  useUpdateEvent,
} from "@/features/events/hooks/useEventQueries";
import type { EventResponse, EventStatus, EventUpsertRequest } from "@/types/event";

const STATUS_OPTIONS: EventStatus[] = ["DRAFT", "REGISTRATION_OPEN", "UPCOMING", "ONGOING", "ENDED", "CANCELLED"];

function toInputDateTime(value: string) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

function toApiDateTime(value: string) {
  return new Date(value).toISOString();
}

function createBlankDraft(): EventUpsertRequest {
  const now = new Date();
  const start = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const deadline = new Date(start.getTime() - 24 * 60 * 60 * 1000);

  return {
    title: "",
    slug: "",
    description: "",
    coverImageUrl: "",
    locationName: "",
    locationAddress: "",
    startAt: start.toISOString(),
    endAt: end.toISOString(),
    registrationDeadline: deadline.toISOString(),
    capacity: 120,
    status: "DRAFT",
    agenda: [
      {
        title: "Welcome session",
        description: "Opening and community warm-up.",
        startAt: start.toISOString(),
        endAt: new Date(start.getTime() + 30 * 60 * 1000).toISOString(),
        displayOrder: 1,
      },
    ],
    speakers: [],
    gallery: [],
  };
}

function toDraft(event: EventResponse): EventUpsertRequest {
  return {
    title: event.title,
    slug: event.slug,
    description: event.description,
    coverImageUrl: event.coverImageUrl ?? "",
    locationName: event.locationName,
    locationAddress: event.locationAddress ?? "",
    startAt: event.startAt,
    endAt: event.endAt,
    registrationDeadline: event.registrationDeadline,
    capacity: event.capacity,
    status: event.status,
    agenda: event.agenda.map((item) => ({
      title: item.title,
      description: item.description ?? "",
      startAt: item.startAt,
      endAt: item.endAt,
      displayOrder: item.displayOrder,
    })),
    speakers: event.speakers.map((speaker) => ({
      fullName: speaker.fullName,
      title: speaker.title,
      organization: speaker.organization,
      avatarUrl: speaker.avatarUrl,
      bio: speaker.bio,
      displayOrder: speaker.displayOrder,
    })),
    gallery: event.gallery.map((item) => ({
      imageUrl: item.imageUrl,
      caption: item.caption,
      altText: item.altText,
      displayOrder: item.displayOrder,
    })),
  };
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Da co loi xay ra.";
}

export function AdminEventApiPage() {
  return (
    <AdminAccessGuard allowedRoles={["ADMIN", "ORGANIZER"]}>
      <AdminEventWorkspace />
    </AdminAccessGuard>
  );
}

function AdminEventWorkspace() {
  const [keyword, setKeyword] = useState("");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EventUpsertRequest>(() => createBlankDraft());
  const [speakerLines, setSpeakerLines] = useState("");
  const [galleryLines, setGalleryLines] = useState("");
  const [qrToken, setQrToken] = useState("");
  const [checkInNote, setCheckInNote] = useState("");

  const eventsQuery = useEvents({ size: 50, keyword, sort: "startAt", direction: "DESC" });
  const selectedEvent = useMemo(
    () => eventsQuery.data?.content.find((event) => event.id === selectedEventId) ?? null,
    [eventsQuery.data?.content, selectedEventId],
  );
  const registrationsQuery = useEventRegistrations(selectedEventId);
  const attendanceQuery = useEventAttendance(selectedEventId);

  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent();
  const deleteMutation = useDeleteEvent();
  const checkInMutation = useCheckInEventQr();

  useEffect(() => {
    if (!selectedEventId && eventsQuery.data?.content[0]) {
      setSelectedEventId(eventsQuery.data.content[0].id);
    }
  }, [eventsQuery.data?.content, selectedEventId]);

  useEffect(() => {
    if (!selectedEvent) {
      return;
    }
    const nextDraft = toDraft(selectedEvent);
    setDraft(nextDraft);
    setSpeakerLines(nextDraft.speakers.map((speaker) => [speaker.fullName, speaker.title, speaker.organization].filter(Boolean).join(" | ")).join("\n"));
    setGalleryLines(nextDraft.gallery.map((item) => [item.imageUrl, item.caption, item.altText].filter(Boolean).join(" | ")).join("\n"));
  }, [selectedEvent]);

  const normalizedDraft = useMemo<EventUpsertRequest>(() => ({
    ...draft,
    speakers: speakerLines
      .split("\n")
      .map((line, index) => {
        const [fullName, title, organization] = line.split("|").map((item) => item.trim());
        return fullName ? { fullName, title: title || null, organization: organization || null, avatarUrl: null, bio: null, displayOrder: index + 1 } : null;
      })
      .filter(Boolean) as EventUpsertRequest["speakers"],
    gallery: galleryLines
      .split("\n")
      .map((line, index) => {
        const [imageUrl, caption, altText] = line.split("|").map((item) => item.trim());
        return imageUrl ? { imageUrl, caption: caption || null, altText: altText || null, displayOrder: index + 1 } : null;
      })
      .filter(Boolean) as EventUpsertRequest["gallery"],
  }), [draft, galleryLines, speakerLines]);

  const handleCreateNew = () => {
    setSelectedEventId(null);
    setDraft(createBlankDraft());
    setSpeakerLines("");
    setGalleryLines("");
  };

  const handleSave = async () => {
    try {
      const saved = selectedEvent
        ? await updateMutation.mutateAsync({ eventId: selectedEvent.id, payload: normalizedDraft })
        : await createMutation.mutateAsync(normalizedDraft);
      setSelectedEventId(saved.id);
      toast.success(selectedEvent ? "Da cap nhat su kien." : "Da tao su kien moi.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDelete = async () => {
    if (!selectedEvent || !window.confirm(`Xoa su kien "${selectedEvent.title}"?`)) {
      return;
    }
    try {
      await deleteMutation.mutateAsync(selectedEvent.id);
      setSelectedEventId(null);
      setDraft(createBlankDraft());
      toast.success("Da xoa su kien.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleCheckIn = async () => {
    try {
      await checkInMutation.mutateAsync({ qrToken, note: checkInNote });
      setQrToken("");
      setCheckInNote("");
      toast.success("Check-in QR thanh cong.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <section className="rounded-[34px] border border-emerald-100 bg-[radial-gradient(circle_at_top_left,#ecfdf5_0%,#fffaf0_45%,#ffffff_100%)] p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Badge variant="success" className="uppercase tracking-[0.22em]">Admin Events</Badge>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-950 md:text-4xl">Event command workspace</h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-600">
              Quan ly CRUD, capacity, agenda, speakers, gallery, registration, QR check-in va attendance.
            </p>
          </div>
          <Button onClick={handleCreateNew} className="rounded-2xl bg-[#014D2D]">Tao su kien moi</Button>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <Card className="rounded-[28px] border-gray-100">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Tim su kien" className="rounded-2xl pl-9" />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {eventsQuery.data?.content.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => setSelectedEventId(event.id)}
                className={`w-full rounded-[24px] border p-4 text-left transition-all ${
                  selectedEventId === event.id ? "border-emerald-200 bg-emerald-50" : "border-gray-100 bg-white hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-gray-950">{event.title}</h3>
                    <p className="mt-1 text-sm text-gray-500">{event.locationName}</p>
                  </div>
                  <Badge variant={event.registrationOpen ? "success" : "muted"}>{event.status}</Badge>
                </div>
                <div className="mt-3 flex gap-2 text-xs text-gray-500">
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{event.registeredCount}/{event.capacity}</span>
                  <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{new Date(event.startAt).toLocaleDateString("vi-VN")}</span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <section className="space-y-6">
          <Card className="rounded-[28px] border-gray-100">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{selectedEvent ? "Chinh sua su kien" : "Tao su kien"}</CardTitle>
              <div className="flex gap-2">
                {selectedEvent && (
                  <Button variant="destructive" onClick={handleDelete} className="rounded-2xl">
                    <Trash2 className="h-4 w-4" /> Xoa
                  </Button>
                )}
                <Button onClick={handleSave} className="rounded-2xl bg-[#014D2D]" disabled={createMutation.isPending || updateMutation.isPending}>
                  <Save className="h-4 w-4" /> Luu
                </Button>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <Field label="Tieu de" value={draft.title} onChange={(value) => setDraft((current) => ({ ...current, title: value }))} />
              <Field label="Slug" value={draft.slug ?? ""} onChange={(value) => setDraft((current) => ({ ...current, slug: value }))} />
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">Mo ta</label>
                <textarea value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} rows={4} className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#014D2D]" />
              </div>
              <Field label="Anh bia URL" value={draft.coverImageUrl ?? ""} onChange={(value) => setDraft((current) => ({ ...current, coverImageUrl: value }))} />
              <Field label="Dia diem" value={draft.locationName} onChange={(value) => setDraft((current) => ({ ...current, locationName: value }))} />
              <Field label="Dia chi" value={draft.locationAddress ?? ""} onChange={(value) => setDraft((current) => ({ ...current, locationAddress: value }))} />
              <Field label="Capacity" type="number" value={String(draft.capacity)} onChange={(value) => setDraft((current) => ({ ...current, capacity: Number(value) || 1 }))} />
              <DateField label="Bat dau" value={draft.startAt} onChange={(value) => setDraft((current) => ({ ...current, startAt: value }))} />
              <DateField label="Ket thuc" value={draft.endAt} onChange={(value) => setDraft((current) => ({ ...current, endAt: value }))} />
              <DateField label="Han dang ky" value={draft.registrationDeadline} onChange={(value) => setDraft((current) => ({ ...current, registrationDeadline: value }))} />
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">Trang thai</label>
                <select value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value as EventStatus }))} className="h-10 w-full rounded-2xl border border-gray-200 bg-white px-3 text-sm">
                  {STATUS_OPTIONS.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
              <TextAreaBlock title="Speakers" helper="Moi dong: Ten | Chuc danh | Don vi" value={speakerLines} onChange={setSpeakerLines} />
              <TextAreaBlock title="Gallery" helper="Moi dong: Image URL | Caption | Alt text" value={galleryLines} onChange={setGalleryLines} />
            </CardContent>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card className="rounded-[28px] border-gray-100">
              <CardHeader><CardTitle className="flex items-center gap-2"><QrCode className="h-5 w-5 text-emerald-700" /> QR Check-in</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <Input value={qrToken} onChange={(event) => setQrToken(event.target.value)} placeholder="Dan QR token tai day" className="rounded-2xl" />
                <Input value={checkInNote} onChange={(event) => setCheckInNote(event.target.value)} placeholder="Ghi chu tuy chon" className="rounded-2xl" />
                <Button onClick={handleCheckIn} disabled={!qrToken.trim() || checkInMutation.isPending} className="w-full rounded-2xl bg-[#014D2D]">
                  <CheckCircle2 className="h-4 w-4" /> Xac minh attendance
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-[28px] border-gray-100">
              <CardHeader><CardTitle>Attendance</CardTitle></CardHeader>
              <CardContent className="max-h-72 space-y-3 overflow-auto">
                {attendanceQuery.data?.map((item) => (
                  <div key={item.id} className="rounded-2xl bg-emerald-50 p-3 text-sm">
                    <p className="font-bold text-gray-950">{item.scholarName}</p>
                    <p className="text-gray-500">{new Date(item.checkedInAt).toLocaleString("vi-VN")} by {item.verifiedByEmail}</p>
                  </div>
                ))}
                {attendanceQuery.data?.length === 0 && <p className="text-sm text-gray-500">Chua co attendance.</p>}
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-[28px] border-gray-100">
            <CardHeader><CardTitle>Registrations</CardTitle></CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {registrationsQuery.data?.map((registration) => (
                <div key={registration.id} className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-gray-950">{registration.scholarName}</p>
                      <p className="text-sm text-gray-500">{registration.scholarEmail}</p>
                    </div>
                    <Badge variant={registration.attended ? "success" : "warning"}>{registration.attended ? "ATTENDED" : registration.status}</Badge>
                  </div>
                  <p className="mt-3 break-all font-mono text-xs text-gray-500">{registration.qrToken}</p>
                </div>
              ))}
              {registrationsQuery.data?.length === 0 && <p className="text-sm text-gray-500">Chua co dang ky.</p>}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">{label}</label>
      <Input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="rounded-2xl" />
    </div>
  );
}

function DateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <Field label={label} type="datetime-local" value={toInputDateTime(value)} onChange={(nextValue) => onChange(toApiDateTime(nextValue))} />;
}

function TextAreaBlock({ title, helper, value, onChange }: { title: string; helper: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="space-y-1.5 md:col-span-2">
      <label className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">{title}</label>
      <p className="text-xs text-gray-500">{helper}</p>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#014D2D]" />
    </div>
  );
}
