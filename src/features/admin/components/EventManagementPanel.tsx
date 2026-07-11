"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Plus,
  QrCode,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { PixelQrCode } from "@/shared/components/PixelQrCode";
import type {
  Event,
  EventAgendaItem,
  EventAttendanceStatus,
  EventDraft,
  EventStatus,
} from "@/types/app";

interface EventManagementPanelProps {
  events: Event[];
  onCreateEvent: (draft: EventDraft) => string;
  onUpdateEvent: (eventId: string, draft: EventDraft) => void;
  onDeleteEvent: (eventId: string) => void;
  onUpdateAttendance: (
    eventId: string,
    registrationId: string,
    status: EventAttendanceStatus,
  ) => void;
}

type EventFilterStatus = "ALL" | EventStatus;
type EditorMode = "create" | "edit";

function createBlankAgendaItem(): EventAgendaItem {
  return {
    id: `agenda-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    startTime: "09:00",
    endTime: "09:30",
    title: "",
    description: "",
    speaker: "",
  };
}

function createBlankDraft(): EventDraft {
  return {
    name: "",
    desc: "",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
    startAt: "",
    endAt: "",
    registrationDeadline: "",
    location: "",
    cost: "Free",
    status: "draft",
    capacity: 100,
    agenda: [createBlankAgendaItem()],
    speakers: [],
  };
}

function toDraft(event: Event): EventDraft {
  return {
    name: event.name,
    desc: event.desc,
    image: event.image,
    startAt: event.startAt,
    endAt: event.endAt,
    registrationDeadline: event.registrationDeadline,
    location: event.location,
    cost: event.cost,
    status: event.status,
    capacity: event.capacity,
    agenda: event.agenda.map((item) => ({ ...item })),
    speakers: [...event.speakers],
  };
}

function normalizeSpeakerList(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function getStatusTone(status: EventStatus) {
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

function getAttendanceTone(status: EventAttendanceStatus) {
  switch (status) {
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

export function EventManagementPanel({
  events,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onUpdateAttendance,
}: EventManagementPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EventFilterStatus>("ALL");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(events[0]?.id ?? null);
  const [editorMode, setEditorMode] = useState<EditorMode>(events.length > 0 ? "edit" : "create");
  const [draft, setDraft] = useState<EventDraft>(() => (events[0] ? toDraft(events[0]) : createBlankDraft()));

  const filteredEvents = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return events.filter((event) => {
      const matchesQuery =
        !normalizedQuery ||
        event.name.toLowerCase().includes(normalizedQuery) ||
        event.location.toLowerCase().includes(normalizedQuery) ||
        event.desc.toLowerCase().includes(normalizedQuery);
      const matchesStatus = statusFilter === "ALL" || event.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [events, searchQuery, statusFilter]);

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

  useEffect(() => {
    if (editorMode === "edit" && selectedEvent) {
      setDraft(toDraft(selectedEvent));
      return;
    }

    if (editorMode === "edit" && !selectedEvent && events[0]) {
      setSelectedEventId(events[0].id);
      return;
    }

    if (editorMode === "create") {
      setDraft((current) => (current.name || current.location || current.desc ? current : createBlankDraft()));
    }
  }, [editorMode, events, selectedEvent]);

  const canSave =
    draft.name.trim().length > 0 &&
    draft.desc.trim().length > 0 &&
    draft.location.trim().length > 0 &&
    draft.startAt.trim().length > 0 &&
    draft.endAt.trim().length > 0 &&
    draft.registrationDeadline.trim().length > 0 &&
    draft.capacity > 0 &&
    draft.agenda.length > 0 &&
    draft.agenda.every((item) => item.title.trim().length > 0 && item.description.trim().length > 0);

  const handleDraftChange = <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const handleAgendaChange = (agendaId: string, key: keyof EventAgendaItem, value: string) => {
    setDraft((current) => ({
      ...current,
      agenda: current.agenda.map((item) => (item.id === agendaId ? { ...item, [key]: value } : item)),
    }));
  };

  const handleAddAgendaItem = () => {
    setDraft((current) => ({ ...current, agenda: [...current.agenda, createBlankAgendaItem()] }));
  };

  const handleRemoveAgendaItem = (agendaId: string) => {
    setDraft((current) => ({
      ...current,
      agenda: current.agenda.length > 1 ? current.agenda.filter((item) => item.id !== agendaId) : current.agenda,
    }));
  };

  const handleStartCreate = () => {
    setEditorMode("create");
    setSelectedEventId(null);
    setDraft(createBlankDraft());
  };

  const handleSelectEvent = (eventId: string) => {
    setEditorMode("edit");
    setSelectedEventId(eventId);
  };

  const handleSave = () => {
    if (!canSave) {
      return;
    }

    const sanitizedDraft: EventDraft = {
      ...draft,
      speakers: draft.speakers.map((speaker) => speaker.trim()).filter(Boolean),
      agenda: draft.agenda.map((item) => ({
        ...item,
        title: item.title.trim(),
        description: item.description.trim(),
        speaker: item.speaker?.trim() ?? "",
      })),
    };

    if (editorMode === "edit" && selectedEvent) {
      onUpdateEvent(selectedEvent.id, sanitizedDraft);
      return;
    }

    const createdId = onCreateEvent(sanitizedDraft);
    setEditorMode("edit");
    setSelectedEventId(createdId);
  };

  const handleDelete = () => {
    if (!selectedEvent) {
      return;
    }

    const confirmed = window.confirm(`Xóa sự kiện "${selectedEvent.name}"? Thao tác này cũng sẽ xóa trạng thái đăng ký cục bộ trong phiên frontend hiện tại.`);
    if (!confirmed) {
      return;
    }

    const remainingEvents = events.filter((event) => event.id !== selectedEvent.id);
    onDeleteEvent(selectedEvent.id);

    if (remainingEvents[0]) {
      setSelectedEventId(remainingEvents[0].id);
      setEditorMode("edit");
      return;
    }

    setSelectedEventId(null);
    setEditorMode("create");
    setDraft(createBlankDraft());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Quản lý sự kiện</p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">Vận hành sự kiện từ một không gian làm việc</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-500">
            Giai đoạn này bao gồm CRUD sự kiện, lập agenda, theo dõi đăng ký, rà soát vé QR và cập nhật điểm danh.
          </p>
        </div>
        <button
          type="button"
          onClick={handleStartCreate}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#014D2D] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36]"
        >
          <Plus className="h-4 w-4" />
          Tạo sự kiện mới
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Sự kiện</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{events.length}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Đăng ký</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{totalRegistrations}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Đã tham dự</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{totalAttendance}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Đang mở đăng ký</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">
            {events.filter((event) => event.status === "registering").length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-4">
          <div className="rounded-[28px] border border-gray-100 bg-[#FAF9F6] p-5">
            <div className="flex items-start gap-3">
              <Search className="mt-0.5 h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Bộ lọc hàng đợi</p>
                <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">Tìm bản ghi sự kiện</h4>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Tìm kiếm</label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Tên, địa điểm hoặc mô tả"
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Trạng thái</label>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as EventFilterStatus)}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value="draft">Bản nháp</option>
                  <option value="registering">Đang đăng ký</option>
                  <option value="upcoming">Sắp diễn ra</option>
                  <option value="ended">Đã kết thúc</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {filteredEvents.map((event) => {
              const attendedCount = event.registrations.filter((registration) => registration.attendanceStatus === "ATTENDED").length;
              const isSelected = selectedEventId === event.id && editorMode === "edit";

              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => handleSelectEvent(event.id)}
                  className={`w-full rounded-[28px] border p-5 text-left transition-all ${
                    isSelected
                      ? "border-emerald-200 bg-emerald-50/60 shadow-sm"
                      : "border-gray-100 bg-white hover:border-gray-200 hover:bg-slate-50/70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-lg font-bold tracking-tight text-gray-900">{event.name}</h4>
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${getStatusTone(event.status)}`}>
                          {event.status}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-gray-500">{event.location}</p>
                    </div>
                    <CalendarDays className="h-5 w-5 text-emerald-700" />
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-2xl bg-[#FAF9F6] px-3 py-2 text-center">
                      <p className="font-bold text-gray-900">{event.capacity}</p>
                      <p className="mt-1 text-gray-500">Sức chứa</p>
                    </div>
                    <div className="rounded-2xl bg-[#FAF9F6] px-3 py-2 text-center">
                      <p className="font-bold text-gray-900">{event.registrations.length}</p>
                      <p className="mt-1 text-gray-500">Đã đăng ký</p>
                    </div>
                    <div className="rounded-2xl bg-[#FAF9F6] px-3 py-2 text-center">
                      <p className="font-bold text-gray-900">{attendedCount}</p>
                      <p className="mt-1 text-gray-500">Đã tham dự</p>
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredEvents.length === 0 && (
              <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-10 text-center">
                <CalendarDays className="mx-auto h-12 w-12 text-gray-300" />
                <h4 className="mt-4 text-xl font-bold text-gray-900">Không có sự kiện trong chế độ xem này</h4>
                <p className="mt-2 text-sm text-gray-500">Hãy điều chỉnh tìm kiếm, bộ lọc hoặc bắt đầu một bản ghi sự kiện mới.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 xl:col-span-8">
          <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Biên tập sự kiện</p>
                <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                  {editorMode === "edit" && selectedEvent ? `Đang chỉnh sửa ${selectedEvent.name}` : "Tạo sự kiện mới"}
                </h4>
              </div>
              <div className="flex gap-2">
                {editorMode === "edit" && selectedEvent && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 transition-colors hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    Xóa
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!canSave}
                  className={`rounded-2xl px-4 py-3 text-sm font-bold transition-colors ${
                    canSave ? "bg-[#014D2D] text-white hover:bg-[#0A5C36]" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {editorMode === "edit" ? "Lưu thay đổi" : "Tạo sự kiện"}
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Event name</label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(event) => handleDraftChange("name", event.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Description</label>
                <textarea
                  rows={4}
                  value={draft.desc}
                  onChange={(event) => handleDraftChange("desc", event.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Cover image URL</label>
                <input
                  type="url"
                  value={draft.image}
                  onChange={(event) => handleDraftChange("image", event.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Start time</label>
                <input
                  type="datetime-local"
                  value={draft.startAt.slice(0, 16)}
                  onChange={(event) => handleDraftChange("startAt", event.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">End time</label>
                <input
                  type="datetime-local"
                  value={draft.endAt.slice(0, 16)}
                  onChange={(event) => handleDraftChange("endAt", event.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Registration deadline</label>
                <input
                  type="datetime-local"
                  value={draft.registrationDeadline.slice(0, 16)}
                  onChange={(event) => handleDraftChange("registrationDeadline", event.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Capacity</label>
                <input
                  type="number"
                  min={1}
                  value={draft.capacity}
                  onChange={(event) => handleDraftChange("capacity", Number(event.target.value) || 0)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Status</label>
                <select
                  value={draft.status}
                  onChange={(event) => handleDraftChange("status", event.target.value as EventStatus)}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                >
                  <option value="draft">Draft</option>
                  <option value="registering">Registering</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="ended">Ended</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Cost label</label>
                <input
                  type="text"
                  value={draft.cost}
                  onChange={(event) => handleDraftChange("cost", event.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Location</label>
                <input
                  type="text"
                  value={draft.location}
                  onChange={(event) => handleDraftChange("location", event.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 rounded-[28px] border border-gray-100 bg-[#FAF9F6] p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Agenda</p>
                  <h5 className="mt-2 text-lg font-bold tracking-tight text-gray-900">Plan the session flow</h5>
                </div>
                <button
                  type="button"
                  onClick={handleAddAgendaItem}
                  className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <Plus className="h-4 w-4" />
                  Add item
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {draft.agenda.map((item, index) => (
                  <div key={item.id} className="rounded-[24px] border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-gray-900">Agenda item {index + 1}</p>
                      <button
                        type="button"
                        onClick={() => handleRemoveAgendaItem(item.id)}
                        className="text-xs font-bold text-rose-600 transition-colors hover:text-rose-700"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <input
                        type="time"
                        value={item.startTime}
                        onChange={(event) => handleAgendaChange(item.id, "startTime", event.target.value)}
                        className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                      />
                      <input
                        type="time"
                        value={item.endTime}
                        onChange={(event) => handleAgendaChange(item.id, "endTime", event.target.value)}
                        className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={item.title}
                        onChange={(event) => handleAgendaChange(item.id, "title", event.target.value)}
                        placeholder="Session title"
                        className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none md:col-span-2"
                      />
                      <textarea
                        rows={3}
                        value={item.description}
                        onChange={(event) => handleAgendaChange(item.id, "description", event.target.value)}
                        placeholder="What happens in this agenda block?"
                        className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none md:col-span-2"
                      />
                      <input
                        type="text"
                        value={item.speaker ?? ""}
                        onChange={(event) => handleAgendaChange(item.id, "speaker", event.target.value)}
                        placeholder="Optional speaker or owner"
                        className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none md:col-span-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-[28px] border border-gray-100 bg-[#FAF9F6] p-5">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Speakers</p>
              <p className="mt-2 text-sm text-gray-500">Use one line per speaker or host.</p>
              <textarea
                rows={4}
                value={draft.speakers.join("\n")}
                onChange={(event) => handleDraftChange("speakers", normalizeSpeakerList(event.target.value))}
                className="mt-4 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                placeholder="Speaker 1&#10;Speaker 2"
              />
            </div>
          </div>

          <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Attendance queue</p>
                <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                  {selectedEvent ? `${selectedEvent.registrations.length} tickets for ${selectedEvent.name}` : "Select an event to review tickets"}
                </h4>
              </div>
              <QrCode className="h-5 w-5 text-emerald-600" />
            </div>

            {selectedEvent ? (
              <div className="mt-5 space-y-4">
                {selectedEvent.registrations.length > 0 ? (
                  selectedEvent.registrations.map((registration) => (
                    <div key={registration.id} className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[100px_minmax(0,1fr)]">
                        <PixelQrCode
                          code={registration.qrCode}
                          className="rounded-[22px] border border-gray-200 bg-white p-2.5 shadow-sm"
                        />
                        <div className="space-y-4">
                          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <div>
                              <h5 className="text-base font-bold text-gray-900">{registration.scholarName}</h5>
                              <p className="mt-1 text-sm text-gray-500">{registration.scholarEmail}</p>
                              <p className="mt-2 font-mono text-xs font-semibold text-gray-600">{registration.qrCode}</p>
                            </div>
                            <span className={`inline-flex rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] ${getAttendanceTone(registration.attendanceStatus)}`}>
                              {registration.attendanceStatus}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {(["REGISTERED", "ATTENDED", "ABSENT"] as EventAttendanceStatus[]).map((status) => (
                              <button
                                key={status}
                                type="button"
                                onClick={() => onUpdateAttendance(selectedEvent.id, registration.id, status)}
                                className={`rounded-2xl px-3 py-2 text-xs font-bold transition-colors ${
                                  registration.attendanceStatus === status
                                    ? "bg-[#014D2D] text-white"
                                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[24px] border border-dashed border-gray-200 bg-white p-10 text-center">
                    <Users className="mx-auto h-10 w-10 text-gray-300" />
                    <h5 className="mt-4 text-lg font-bold text-gray-900">No registrations yet</h5>
                    <p className="mt-2 text-sm text-gray-500">Once scholars register, tickets and attendance controls will appear here.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-[24px] border border-dashed border-gray-200 bg-[#FAF9F6] p-10 text-center">
                <Clock3 className="mx-auto h-10 w-10 text-gray-300" />
                <h5 className="mt-4 text-lg font-bold text-gray-900">Create or select an event</h5>
                <p className="mt-2 text-sm text-gray-500">The registration and attendance workspace becomes active when an event record is in focus.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
