"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  CheckCircle2,
  ImageIcon,
  Plus,
  QrCode,
  Save,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  AdminConfirmReasonDialog,
  AdminFieldShell,
  AdminGeneratedSlugField,
  AdminMediaUploadField,
  AdminReadOnlyField,
  AdminTextField,
  AdminTextareaField,
} from "@/features/admin/components/AdminFormKit";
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
import type {
  EventAgendaItemRequest,
  EventGalleryItemRequest,
  EventResponse,
  EventSpeakerRequest,
  EventStatus,
  EventUpsertRequest,
} from "@/types/event";

const STATUS_OPTIONS: EventStatus[] = ["DRAFT", "REGISTRATION_OPEN", "UPCOMING", "ONGOING", "ENDED", "CANCELLED"];

const STATUS_LABELS: Record<EventStatus, string> = {
  DRAFT: "B?n nháp",
  REGISTRATION_OPEN: "M? dang ký",
  UPCOMING: "S?p di?n ra",
  ONGOING: "Ðang di?n ra",
  ENDED: "Ðã k?t thúc",
  CANCELLED: "Ðã h?y",
};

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
  if (!value) {
    return "";
  }
  return new Date(value).toISOString();
}

function createAgendaItem(startAt: string, index: number): EventAgendaItemRequest {
  const start = new Date(startAt || Date.now());
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  return {
    title: "",
    description: "",
    startAt: start.toISOString(),
    endAt: end.toISOString(),
    displayOrder: index + 1,
  };
}

function createSpeaker(index: number): EventSpeakerRequest {
  return {
    fullName: "",
    title: "",
    organization: "",
    avatarUrl: "",
    bio: "",
    displayOrder: index + 1,
  };
}

function createGalleryItem(index: number): EventGalleryItemRequest {
  return {
    imageUrl: "",
    caption: "",
    altText: "",
    displayOrder: index + 1,
  };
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
        title: "Khai m?c",
        description: "Chào m?ng h?c gi? và kh?i d?ng c?ng d?ng.",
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
    agenda: event.agenda.map((item, index) => ({
      title: item.title,
      description: item.description ?? "",
      startAt: item.startAt,
      endAt: item.endAt,
      displayOrder: item.displayOrder ?? index + 1,
    })),
    speakers: event.speakers.map((speaker, index) => ({
      fullName: speaker.fullName,
      title: speaker.title ?? "",
      organization: speaker.organization ?? "",
      avatarUrl: speaker.avatarUrl ?? "",
      bio: speaker.bio ?? "",
      displayOrder: speaker.displayOrder ?? index + 1,
    })),
    gallery: event.gallery.map((item, index) => ({
      imageUrl: item.imageUrl,
      caption: item.caption ?? "",
      altText: item.altText ?? "",
      displayOrder: item.displayOrder ?? index + 1,
    })),
  };
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Ðã có l?i x?y ra.";
}

function normalizeListOrder<T extends { displayOrder?: number | null }>(items: T[]) {
  return items.map((item, index) => ({ ...item, displayOrder: index + 1 }));
}

export function AdminEventApiPage() {
  return (
    <AdminAccessGuard allowedRoles={["ADMIN"]}>
      <AdminEventWorkspace />
    </AdminAccessGuard>
  );
}

function AdminEventWorkspace() {
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<EventStatus | "ALL">("ALL");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EventUpsertRequest>(() => createBlankDraft());
  const [qrToken, setQrToken] = useState("");
  const [checkInNote, setCheckInNote] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const eventsQuery = useEvents({ size: 50, keyword, status: statusFilter, sort: "startAt", direction: "DESC" });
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
    setDraft(toDraft(selectedEvent));
  }, [selectedEvent]);

  const normalizedDraft = useMemo<EventUpsertRequest>(() => ({
    ...draft,
    slug: draft.slug?.trim() || null,
    coverImageUrl: draft.coverImageUrl?.trim() || null,
    locationAddress: draft.locationAddress?.trim() || null,
    agenda: normalizeListOrder(
      draft.agenda
        .filter((item) => item.title.trim() || item.description?.trim())
        .map((item) => ({
          title: item.title.trim(),
          description: item.description?.trim() || null,
          startAt: item.startAt,
          endAt: item.endAt,
          displayOrder: item.displayOrder,
        })),
    ),
    speakers: normalizeListOrder(
      draft.speakers
        .filter((speaker) => speaker.fullName.trim())
        .map((speaker) => ({
          fullName: speaker.fullName.trim(),
          title: speaker.title?.trim() || null,
          organization: speaker.organization?.trim() || null,
          avatarUrl: speaker.avatarUrl?.trim() || null,
          bio: speaker.bio?.trim() || null,
          displayOrder: speaker.displayOrder,
        })),
    ),
    gallery: normalizeListOrder(
      draft.gallery
        .filter((item) => item.imageUrl.trim())
        .map((item) => ({
          imageUrl: item.imageUrl.trim(),
          caption: item.caption?.trim() || null,
          altText: item.altText?.trim() || null,
          displayOrder: item.displayOrder,
        })),
    ),
  }), [draft]);

  const formErrors = useMemo(() => {
    const errors: string[] = [];
    const start = new Date(draft.startAt);
    const end = new Date(draft.endAt);
    const deadline = new Date(draft.registrationDeadline);

    if (!draft.title.trim()) errors.push("Tiêu d? s? ki?n là b?t bu?c.");
    if (!draft.description.trim()) errors.push("Mô t? s? ki?n là b?t bu?c.");
    if (!draft.locationName.trim()) errors.push("Ð?a di?m là b?t bu?c.");
    if (!Number.isFinite(draft.capacity) || draft.capacity < 1) errors.push("S?c ch?a ph?i l?n hon 0.");
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || Number.isNaN(deadline.getTime())) {
      errors.push("Vui lòng nh?p d?y d? th?i gian h?p l?.");
    } else {
      if (end <= start) errors.push("Th?i gian k?t thúc ph?i sau th?i gian b?t d?u.");
      if (deadline >= start) errors.push("H?n dang ký ph?i tru?c th?i gian b?t d?u.");
    }
    draft.agenda.forEach((item, index) => {
      const itemStart = new Date(item.startAt);
      const itemEnd = new Date(item.endAt);
      if (!item.title.trim()) errors.push(`M?c chuong trình ${index + 1} c?n có tiêu d?.`);
      if (itemEnd <= itemStart) errors.push(`M?c chuong trình ${index + 1} c?n k?t thúc sau th?i gian b?t d?u.`);
    });
    draft.gallery.forEach((item, index) => {
      if (item.imageUrl.trim() && !/^https?:\/\/.+/i.test(item.imageUrl.trim())) {
        errors.push(`?nh thu vi?n ${index + 1} chua du?c t?i lên thành công.`);
      }
    });
    draft.speakers.forEach((speaker, index) => {
      if (speaker.avatarUrl?.trim() && !/^https?:\/\/.+/i.test(speaker.avatarUrl.trim())) {
        errors.push(`?nh di?n gi? ${index + 1} chua du?c t?i lên thành công.`);
      }
    });

    return errors;
  }, [draft]);

  const handleCreateNew = () => {
    setSelectedEventId(null);
    setDraft(createBlankDraft());
  };

  const handleSave = async () => {
    if (formErrors.length > 0) {
      toast.error(formErrors[0]);
      return;
    }

    try {
      const saved = selectedEvent
        ? await updateMutation.mutateAsync({ eventId: selectedEvent.id, payload: normalizedDraft })
        : await createMutation.mutateAsync(normalizedDraft);
      setSelectedEventId(saved.id);
      toast.success(selectedEvent ? "Ðã c?p nh?t s? ki?n." : "Ðã t?o s? ki?n m?i.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDelete = async () => {
    if (!selectedEvent) {
      return;
    }
    try {
      await deleteMutation.mutateAsync(selectedEvent.id);
      setSelectedEventId(null);
      setDraft(createBlankDraft());
      setDeleteDialogOpen(false);
      toast.success("Ðã xóa s? ki?n.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleCheckIn = async () => {
    try {
      await checkInMutation.mutateAsync({ qrToken, note: checkInNote });
      setQrToken("");
      setCheckInNote("");
      toast.success("Check-in QR thành công.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const updateAgenda = (index: number, patch: Partial<EventAgendaItemRequest>) => {
    setDraft((current) => ({
      ...current,
      agenda: current.agenda.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    }));
  };

  const updateSpeaker = (index: number, patch: Partial<EventSpeakerRequest>) => {
    setDraft((current) => ({
      ...current,
      speakers: current.speakers.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    }));
  };

  const updateGallery = (index: number, patch: Partial<EventGalleryItemRequest>) => {
    setDraft((current) => ({
      ...current,
      gallery: current.gallery.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    }));
  };

  const moveItem = <T,>(items: T[], index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= items.length) {
      return items;
    }
    const nextItems = [...items];
    const [item] = nextItems.splice(index, 1);
    nextItems.splice(nextIndex, 0, item);
    return nextItems;
  };

  return (
    <main className="mx-auto max-w-[1480px] space-y-6 px-6 py-10 lg:px-8">
      <section className="rounded-hero border border-border bg-card p-6 shadow-card md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Badge variant="success" className="uppercase tracking-eyebrow">Qu?n tr? s? ki?n</Badge>
            <h1 className="mt-4 text-h2 font-bold tracking-title text-foreground md:text-h1">Không gian di?u ph?i s? ki?n</h1>
            <p className="mt-2 max-w-3xl text-body-sm leading-relaxed text-muted-foreground">
              Qu?n lý CRUD, s?c ch?a, l?ch trình, di?n gi?, thu vi?n ?nh, dang ký, QR check-in và di?m danh.
            </p>
          </div>
          <Button onClick={handleCreateNew} className="rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active">T?o s? ki?n m?i</Button>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <Card className="rounded-3xl border-border shadow-sm">
            <CardContent className="space-y-3 p-4">
              <div className="relative">
                <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Tìm s? ki?n"
                  className="h-12 rounded-2xl bg-primary-soft/35 pl-9 focus-visible:bg-card"
                />
              </div>
              <NativeSelect
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as EventStatus | "ALL")}
                className="h-12 rounded-2xl bg-primary-soft/35"
                aria-label="L?c tr?ng thái s? ki?n"
              >
                <option value="ALL">T?t c? tr?ng thái</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                ))}
              </NativeSelect>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {eventsQuery.data?.content.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => setSelectedEventId(event.id)}
                aria-pressed={selectedEventId === event.id}
                className={`w-full rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35 ${
                  selectedEventId === event.id ? "border-primary/20 bg-primary-soft" : "border-border bg-card hover:bg-primary-soft/35"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-foreground">{event.title}</h3>
                    <p className="mt-1 text-body-sm text-muted-foreground">{event.locationName}</p>
                  </div>
                  <Badge variant={event.registrationOpen ? "success" : "muted"}>{STATUS_LABELS[event.status]}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-caption text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden="true" />{event.registeredCount}/{event.capacity}</span>
                  <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />{new Date(event.startAt).toLocaleDateString("vi-VN")}</span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <section className="space-y-6">
          <Card className="rounded-3xl border-border shadow-card">
            <CardHeader className="gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>{selectedEvent ? "Ch?nh s?a s? ki?n" : "T?o s? ki?n"}</CardTitle>
                <p className="mt-1 text-body-sm text-muted-foreground">Các tru?ng có d?u * là b?t bu?c. Th?i gian dùng múi gi? Vi?t Nam khi nh?p.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedEvent && (
                  <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)} className="rounded-xl">
                    <Trash2 className="h-4 w-4" aria-hidden="true" /> Xóa
                  </Button>
                )}
                <Button onClick={handleSave} className="rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active" disabled={createMutation.isPending || updateMutation.isPending}>
                  <Save className="h-4 w-4" aria-hidden="true" /> Luu
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {formErrors.length > 0 && (
                <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-body-sm font-semibold text-destructive">
                  {formErrors[0]}
                </div>
              )}

              <section className="grid gap-4 md:grid-cols-2">
                <AdminTextField
                  id="event-title"
                  label="Tiêu d?"
                  value={draft.title}
                  onChange={(value) => setDraft((current) => ({ ...current, title: value }))}
                  placeholder="YOU BELONG Launch Day 2026"
                  helper="Tên s? ki?n hi?n th? công khai."
                  required
                />
                <AdminGeneratedSlugField
                  id="event-slug"
                  sourceValue={draft.title}
                  value={draft.slug ?? ""}
                  onChange={(value) => setDraft((current) => ({ ...current, slug: value }))}
                />
                <AdminTextareaField
                  id="event-description"
                  label="Mô t?"
                  value={draft.description}
                  onChange={(value) => setDraft((current) => ({ ...current, description: value }))}
                  placeholder="Mô t? m?c tiêu, d?i tu?ng và giá tr? tham gia..."
                  helper="T?i da 2000 ký t?."
                  maxLength={2000}
                  required
                  className="md:col-span-2"
                />
                <div className="md:col-span-2">
                  <AdminMediaUploadField
                    id="event-cover"
                    label="?nh bìa"
                    value={draft.coverImageUrl ?? ""}
                    onChange={(value) => setDraft((current) => ({ ...current, coverImageUrl: value }))}
                    helper="Ch?n ?nh ngang t? thi?t b?. H? th?ng s? t? d?ng t?i lên và luu."
                    previewAlt={draft.title || "?nh bìa s? ki?n"}
                  />
                </div>
                <AdminTextField
                  id="event-location-name"
                  label="Ð?a di?m"
                  value={draft.locationName}
                  onChange={(value) => setDraft((current) => ({ ...current, locationName: value }))}
                  placeholder="FPT University Hòa L?c"
                  helper="Tên d?a di?m ng?n g?n."
                  required
                />
                <AdminTextField
                  id="event-capacity"
                  label="S?c ch?a"
                  type="number"
                  value={String(draft.capacity)}
                  onChange={(value) => setDraft((current) => ({ ...current, capacity: Number(value) || 1 }))}
                  placeholder="120"
                  helper="S? lu?ng dang ký t?i da, t?i thi?u 1."
                  required
                />
                <AdminTextareaField
                  id="event-location-address"
                  label="Ð?a ch?"
                  value={draft.locationAddress ?? ""}
                  onChange={(value) => setDraft((current) => ({ ...current, locationAddress: value }))}
                  placeholder="Khu Giáo d?c và Ðào t?o, Hòa L?c..."
                  helper="Ð?a ch? d?y d? d? ngu?i tham d? di chuy?n."
                  rows={3}
                  className="md:col-span-2"
                />
                <DateField label="B?t d?u" id="event-start" value={draft.startAt} onChange={(value) => setDraft((current) => ({ ...current, startAt: value }))} />
                <DateField label="K?t thúc" id="event-end" value={draft.endAt} onChange={(value) => setDraft((current) => ({ ...current, endAt: value }))} />
                <DateField label="H?n dang ký" id="event-deadline" value={draft.registrationDeadline} onChange={(value) => setDraft((current) => ({ ...current, registrationDeadline: value }))} />
                <AdminFieldShell id="event-status" label="Tr?ng thái" helper="Tr?ng thái ?nh hu?ng dang ký và hi?n th?." required>
                  <NativeSelect
                    id="event-status"
                    value={draft.status}
                    onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value as EventStatus }))}
                    className="h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card"
                  >
                    {STATUS_OPTIONS.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
                  </NativeSelect>
                </AdminFieldShell>
              </section>

              <RepeaterSection
                title="Agenda"
                description="M?i m?c chuong trình có th?i gian, mô t? và th? t? riêng. Không còn nh?p theo dòng t? do."
                onAdd={() => setDraft((current) => ({ ...current, agenda: [...current.agenda, createAgendaItem(current.startAt, current.agenda.length)] }))}
              >
                {draft.agenda.map((item, index) => (
                  <div key={index} className="rounded-3xl border border-border bg-card p-4 shadow-sm">
                    <RepeaterHeader
                      title={`M?c ${index + 1}`}
                      onMoveUp={() => setDraft((current) => ({ ...current, agenda: normalizeListOrder(moveItem(current.agenda, index, -1)) }))}
                      onMoveDown={() => setDraft((current) => ({ ...current, agenda: normalizeListOrder(moveItem(current.agenda, index, 1)) }))}
                      onRemove={() => setDraft((current) => ({ ...current, agenda: normalizeListOrder(current.agenda.filter((_, itemIndex) => itemIndex !== index)) }))}
                      disableUp={index === 0}
                      disableDown={index === draft.agenda.length - 1}
                    />
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <AdminTextField id={`agenda-title-${index}`} label="Tiêu d?" value={item.title} onChange={(value) => updateAgenda(index, { title: value })} placeholder="Khai m?c" required />
                      <AdminReadOnlyField label="Th? t?" value={item.displayOrder ?? index + 1} helper="T? d?ng theo th? t? danh sách." />
                      <DateField label="B?t d?u" id={`agenda-start-${index}`} value={item.startAt} onChange={(value) => updateAgenda(index, { startAt: value })} />
                      <DateField label="K?t thúc" id={`agenda-end-${index}`} value={item.endAt} onChange={(value) => updateAgenda(index, { endAt: value })} />
                      <AdminTextareaField id={`agenda-desc-${index}`} label="Mô t?" value={item.description ?? ""} onChange={(value) => updateAgenda(index, { description: value })} rows={3} maxLength={1000} className="md:col-span-2" />
                    </div>
                  </div>
                ))}
              </RepeaterSection>

              <RepeaterSection
                title="Di?n gi?"
                description="M?i di?n gi? có field riêng, ?nh xem tru?c và th? t? rõ ràng."
                onAdd={() => setDraft((current) => ({ ...current, speakers: [...current.speakers, createSpeaker(current.speakers.length)] }))}
              >
                {draft.speakers.length === 0 ? <EmptyStructuredState label="Chua có di?n gi?." /> : draft.speakers.map((speaker, index) => (
                  <div key={index} className="rounded-3xl border border-border bg-card p-4 shadow-sm">
                    <RepeaterHeader
                      title={`Di?n gi? ${index + 1}`}
                      onMoveUp={() => setDraft((current) => ({ ...current, speakers: normalizeListOrder(moveItem(current.speakers, index, -1)) }))}
                      onMoveDown={() => setDraft((current) => ({ ...current, speakers: normalizeListOrder(moveItem(current.speakers, index, 1)) }))}
                      onRemove={() => setDraft((current) => ({ ...current, speakers: normalizeListOrder(current.speakers.filter((_, itemIndex) => itemIndex !== index)) }))}
                      disableUp={index === 0}
                      disableDown={index === draft.speakers.length - 1}
                    />
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <AdminTextField id={`speaker-name-${index}`} label="H? tên" value={speaker.fullName} onChange={(value) => updateSpeaker(index, { fullName: value })} placeholder="Nguy?n Van A" required />
                      <AdminTextField id={`speaker-title-${index}`} label="Ch?c danh" value={speaker.title ?? ""} onChange={(value) => updateSpeaker(index, { title: value })} placeholder="Giám d?c s?n ph?m" />
                      <AdminTextField id={`speaker-org-${index}`} label="Ðon v?" value={speaker.organization ?? ""} onChange={(value) => updateSpeaker(index, { organization: value })} placeholder="FPT Software" />
                      <AdminReadOnlyField label="Th? t?" value={speaker.displayOrder ?? index + 1} helper="T? d?ng theo th? t? danh sách." />
                      <div className="md:col-span-2">
                        <AdminMediaUploadField id={`speaker-avatar-${index}`} label="?nh di?n gi?" value={speaker.avatarUrl ?? ""} onChange={(value) => updateSpeaker(index, { avatarUrl: value })} previewAlt={speaker.fullName || `Di?n gi? ${index + 1}`} />
                      </div>
                      <AdminTextareaField id={`speaker-bio-${index}`} label="Ti?u s?" value={speaker.bio ?? ""} onChange={(value) => updateSpeaker(index, { bio: value })} rows={3} maxLength={1000} className="md:col-span-2" />
                    </div>
                  </div>
                ))}
              </RepeaterSection>

              <RepeaterSection
                title="Thu vi?n ?nh"
                description="M?i ?nh có URL/preview, chú thích và alt text riêng d? d?m b?o accessibility."
                onAdd={() => setDraft((current) => ({ ...current, gallery: [...current.gallery, createGalleryItem(current.gallery.length)] }))}
              >
                {draft.gallery.length === 0 ? <EmptyStructuredState label="Chua có ?nh trong thu vi?n." /> : draft.gallery.map((item, index) => (
                  <div key={index} className="rounded-3xl border border-border bg-card p-4 shadow-sm">
                    <RepeaterHeader
                      title={`?nh ${index + 1}`}
                      onMoveUp={() => setDraft((current) => ({ ...current, gallery: normalizeListOrder(moveItem(current.gallery, index, -1)) }))}
                      onMoveDown={() => setDraft((current) => ({ ...current, gallery: normalizeListOrder(moveItem(current.gallery, index, 1)) }))}
                      onRemove={() => setDraft((current) => ({ ...current, gallery: normalizeListOrder(current.gallery.filter((_, itemIndex) => itemIndex !== index)) }))}
                      disableUp={index === 0}
                      disableDown={index === draft.gallery.length - 1}
                    />
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div className="md:col-span-2">
                        <AdminMediaUploadField id={`gallery-image-${index}`} label="?nh" value={item.imageUrl} onChange={(value) => updateGallery(index, { imageUrl: value })} required previewAlt={item.altText || item.caption || `?nh s? ki?n ${index + 1}`} />
                      </div>
                      <AdminTextField id={`gallery-caption-${index}`} label="Chú thích" value={item.caption ?? ""} onChange={(value) => updateGallery(index, { caption: value })} placeholder="Kho?nh kh?c khai m?c" />
                      <AdminTextField id={`gallery-alt-${index}`} label="Alt text" value={item.altText ?? ""} onChange={(value) => updateGallery(index, { altText: value })} placeholder="H?c gi? tham d? phiên khai m?c" helper="Mô t? ?nh cho trình d?c màn hình." />
                    </div>
                  </div>
                ))}
              </RepeaterSection>
            </CardContent>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card className="rounded-3xl border-border shadow-sm">
              <CardHeader><CardTitle className="flex items-center gap-2"><QrCode className="h-5 w-5 text-primary" aria-hidden="true" /> Ði?m danh QR</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <AdminTextField id="event-qr-token" label="QR token" value={qrToken} onChange={setQrToken} placeholder="Quét ho?c dán QR token" helper="Uu tiên quét QR b?ng thi?t b?, có th? dán token khi c?n." required />
                <AdminTextareaField id="event-checkin-note" label="Ghi chú di?m danh" value={checkInNote} onChange={setCheckInNote} placeholder="Ghi chú tùy ch?n..." rows={3} maxLength={500} />
                <Button onClick={handleCheckIn} disabled={!qrToken.trim() || checkInMutation.isPending} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Xác minh di?m danh
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border shadow-sm">
              <CardHeader><CardTitle>Danh sách di?m danh</CardTitle></CardHeader>
              <CardContent className="max-h-72 space-y-3 overflow-auto">
                {attendanceQuery.data?.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-border bg-primary-soft/45 p-3 text-body-sm">
                    <p className="font-bold text-foreground">{item.scholarName}</p>
                    <p className="text-muted-foreground">{new Date(item.checkedInAt).toLocaleString("vi-VN")} b?i {item.verifiedByEmail}</p>
                  </div>
                ))}
                {attendanceQuery.data?.length === 0 && <p className="text-body-sm text-muted-foreground">Chua có di?m danh.</p>}
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-3xl border-border shadow-sm">
            <CardHeader><CardTitle>Ðang ký</CardTitle></CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {registrationsQuery.data?.map((registration) => (
                <div key={registration.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-foreground">{registration.scholarName}</p>
                      <p className="text-body-sm text-muted-foreground">{registration.scholarEmail}</p>
                    </div>
                    <Badge variant={registration.attended ? "success" : "warning"}>{registration.attended ? "Ðã di?m danh" : registration.status}</Badge>
                  </div>
                  <p className="mt-3 break-all font-mono text-caption text-muted-foreground">{registration.qrToken}</p>
                </div>
              ))}
              {registrationsQuery.data?.length === 0 && <p className="text-body-sm text-muted-foreground">Chua có dang ký.</p>}
            </CardContent>
          </Card>
        </section>
      </div>

      <AdminConfirmReasonDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Xóa s? ki?n?"
        description={selectedEvent ? `B?n dang xóa s? ki?n "${selectedEvent.title}". Hành d?ng này s? g?i API xóa hi?n có và không th? hoàn tác trong giao di?n.` : "B?n dang xóa s? ki?n."}
        confirmLabel="Xóa s? ki?n"
        destructive
        reasonLabel="Ghi chú n?i b?"
        reasonPlaceholder="Ví d?: s? ki?n b? h?y ho?c t?o nh?m..."
        reasonHelper="Ghi chú này ch? dùng d? nh?c ng? c?nh tru?c khi xóa, không g?i lên API hi?n t?i."
        onConfirm={() => void handleDelete()}
        pending={deleteMutation.isPending}
      />
    </main>
  );
}

function DateField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <AdminFieldShell id={id} label={label} helper="Nh?p theo gi? d?a phuong c?a trình duy?t; h? th?ng luu ISO time." required>
      <Input
        id={id}
        type="datetime-local"
        value={toInputDateTime(value)}
        onChange={(event) => onChange(toApiDateTime(event.target.value))}
        className="h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card"
      />
    </AdminFieldShell>
  );
}

function RepeaterSection({
  title,
  description,
  onAdd,
  children,
}: {
  title: string;
  description: string;
  onAdd: () => void;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-3xl border border-border bg-background p-4 md:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-body-lg font-bold text-foreground">{title}</h3>
          <p className="mt-1 text-body-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <Button type="button" variant="outline" onClick={onAdd} className="rounded-xl">
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          Thêm
        </Button>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function RepeaterHeader({
  title,
  onMoveUp,
  onMoveDown,
  onRemove,
  disableUp,
  disableDown,
}: {
  title: string;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  disableUp?: boolean;
  disableDown?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-body-sm font-bold text-foreground">{title}</p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="icon" onClick={onMoveUp} disabled={disableUp} aria-label={`Ðua ${title} lên trên`} title={`Ðua ${title} lên trên`} className="h-11 w-11 rounded-xl">
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button type="button" variant="outline" size="icon" onClick={onMoveDown} disabled={disableDown} aria-label={`Ðua ${title} xu?ng du?i`} title={`Ðua ${title} xu?ng du?i`} className="h-11 w-11 rounded-xl">
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button type="button" variant="destructive" size="icon" onClick={onRemove} aria-label={`Xóa ${title}`} title={`Xóa ${title}`} className="h-11 w-11 rounded-xl">
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function EmptyStructuredState({ label }: { label: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card px-5 py-8 text-center">
      <ImageIcon className="mx-auto h-9 w-9 text-muted-foreground" aria-hidden="true" />
      <p className="mt-3 text-body-sm font-bold text-muted-foreground">{label}</p>
    </div>
  );
}
