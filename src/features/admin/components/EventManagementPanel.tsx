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
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import {
  AdminActionButton,
  AdminStatCard,
  AdminStatGrid,
  AdminStatusBadge,
} from "@/features/admin/components/AdminDesignSystem";
import { AdminConfirmReasonDialog, AdminMediaUploadField } from "@/features/admin/components/AdminFormKit";
import {
  AdminTableEmpty,
  AdminTableFilter,
  AdminTableHeader,
  AdminTableList,
  AdminTableRow,
  AdminTableToolbar,
} from "@/shared/components/AdminTableSystem";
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
  onCreateEvent: (draft: EventDraft) => Promise<string>;
  onUpdateEvent: (eventId: string, draft: EventDraft) => Promise<void>;
  onDeleteEvent: (eventId: string) => Promise<void>;
  saving?: boolean;
}

type EventFilterStatus = "ALL" | EventStatus;
type EditorMode = "create" | "edit";

function createBlankAgendaItem(): EventAgendaItem {
  return {
    id: `agenda-${Date.now()}`,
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
    image: "",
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
      return "border-border bg-muted text-muted-foreground";
    case "registering":
      return "border-border bg-primary-soft text-primary";
    case "upcoming":
      return "border-info/25 bg-info/10 text-info";
    case "ended":
      return "border-border bg-muted text-muted-foreground";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function getAttendanceTone(status: EventAttendanceStatus) {
  switch (status) {
    case "ATTENDED":
      return "border-border bg-primary-soft text-primary";
    case "ABSENT":
      return "border-destructive/25 bg-destructive/10 text-destructive";
    case "REGISTERED":
      return "border-warning/25 bg-warning/10 text-warning";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function getAttendanceStatusLabel(status: EventAttendanceStatus) {
  switch (status) {
    case "ATTENDED":
      return "Đã điểm danh";
    case "ABSENT":
      return "Vắng mặt";
    case "REGISTERED":
      return "Đã đăng ký";
    default:
      return "Chưa xác định";
  }
}

export function EventManagementPanel({
  events,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  saving,
}: EventManagementPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EventFilterStatus>("ALL");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(events[0]?.id ?? null);
  const [editorMode, setEditorMode] = useState<EditorMode>(events.length > 0 ? "edit" : "create");
  const [draft, setDraft] = useState<EventDraft>(() => (events[0] ? toDraft(events[0]) : createBlankDraft()));
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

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

  const handleSave = async () => {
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
      await onUpdateEvent(selectedEvent.id, sanitizedDraft);
      return;
    }

    const createdId = await onCreateEvent(sanitizedDraft);
    setEditorMode("edit");
    setSelectedEventId(createdId);
  };

  const handleDelete = async () => {
    if (!selectedEvent) {
      return;
    }

    const remainingEvents = events.filter((event) => event.id !== selectedEvent.id);
    await onDeleteEvent(selectedEvent.id);
    setDeleteDialogOpen(false);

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
      <AdminTableHeader
        eyebrow="Quản lý sự kiện"
        title="Vận hành sự kiện từ một không gian làm việc"
        description="Giai đoạn này bao gồm CRUD sự kiện, lập agenda, theo dõi đăng ký, rà soát vé QR và cập nhật điểm danh."
        meta={
          <AdminActionButton type="button" onClick={handleStartCreate} className="h-10 px-3">
            <Plus className="h-4 w-4" />
            Tạo mới
          </AdminActionButton>
        }
      />

      <AdminStatGrid>
        <AdminStatCard label="Sự kiện" value={events.length} />
        <AdminStatCard label="Đăng ký" value={totalRegistrations} tone="primary" />
        <AdminStatCard label="Đã tham dự" value={totalAttendance} />
        <AdminStatCard label="Đang mở đăng ký" value={events.filter((event) => event.status === "registering").length} />
      </AdminStatGrid>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-4">
          <AdminTableToolbar
            icon={<Search className="h-5 w-5" aria-hidden="true" />}
            title="Tìm bản ghi sự kiện"
          >
              <AdminTableFilter label="Tìm kiếm" className="lg:col-span-3">
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Tên, địa điểm hoặc mô tả"
                  className="border-border bg-card"
                />
              </AdminTableFilter>
              <AdminTableFilter label="Trạng thái" className="lg:col-span-3">
                <NativeSelect
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as EventFilterStatus)}
                  className="border-border bg-card"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value="draft">Bản nháp</option>
                  <option value="registering">Đang đăng ký</option>
                  <option value="upcoming">Sắp diễn ra</option>
                  <option value="ended">Đã kết thúc</option>
                </NativeSelect>
              </AdminTableFilter>
          </AdminTableToolbar>

          <AdminTableList>
            {filteredEvents.map((event) => {
              const attendedCount = event.registrations.filter((registration) => registration.attendanceStatus === "ATTENDED").length;
              const isSelected = selectedEventId === event.id && editorMode === "edit";

              return (
                <AdminTableRow
                  key={event.id}
                  onClick={() => handleSelectEvent(event.id)}
                  selected={isSelected}
                  ariaLabel={`Chọn sự kiện ${event.name}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-body-lg font-bold tracking-title text-foreground">{event.name}</h4>
                        <AdminStatusBadge className={getStatusTone(event.status)}>
                          {event.status}
                        </AdminStatusBadge>
                      </div>
                      <p className="mt-2 text-body-sm text-muted-foreground">{event.location}</p>
                    </div>
                    <CalendarDays className="h-5 w-5 text-primary" />
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-caption">
                    <div className="rounded-2xl bg-muted px-3 py-2 text-center">
                      <p className="font-bold text-foreground">{event.capacity}</p>
                      <p className="mt-1 text-muted-foreground">Sức chứa</p>
                    </div>
                    <div className="rounded-2xl bg-muted px-3 py-2 text-center">
                      <p className="font-bold text-foreground">{event.registrations.length}</p>
                      <p className="mt-1 text-muted-foreground">Đã đăng ký</p>
                    </div>
                    <div className="rounded-2xl bg-muted px-3 py-2 text-center">
                      <p className="font-bold text-foreground">{attendedCount}</p>
                      <p className="mt-1 text-muted-foreground">Đã tham dự</p>
                    </div>
                  </div>
                </AdminTableRow>
              );
            })}

            {filteredEvents.length === 0 && (
              <AdminTableEmpty
                icon={<CalendarDays className="h-6 w-6" aria-hidden="true" />}
                title="Không có sự kiện trong chế độ xem này"
                description="Hãy điều chỉnh tìm kiếm, bộ lọc hoặc bắt đầu một bản ghi sự kiện mới."
              />
            )}
          </AdminTableList>
        </div>

        <div className="space-y-6 xl:col-span-8">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Biên tập sự kiện</p>
                <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                  {editorMode === "edit" && selectedEvent ? `Đang chỉnh sửa ${selectedEvent.name}` : "Tạo sự kiện mới"}
                </h4>
              </div>
              <div className="flex gap-2">
                {editorMode === "edit" && selectedEvent && (
                  <button
                    type="button"
                    onClick={() => setDeleteDialogOpen(true)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-body-sm font-bold text-destructive transition-colors hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                    Xóa
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!canSave || saving}
                  className={`rounded-xl px-4 py-3 text-body-sm font-semibold transition-colors ${
                    canSave ? "bg-primary text-primary-foreground hover:bg-primary-hover" : "bg-muted text-muted-foreground/70"
                  }`}
                >
                  {editorMode === "edit" ? "Lưu thay đổi" : "Tạo sự kiện"}
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-body-sm font-semibold text-foreground">Tên sự kiện</label>
                <Input
                  type="text"
                  value={draft.name}
                  onChange={(event) => handleDraftChange("name", event.target.value)}
                  className="border-border"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-body-sm font-semibold text-foreground">Mô tả</label>
                <Textarea
                  rows={4}
                  value={draft.desc}
                  onChange={(event) => handleDraftChange("desc", event.target.value)}
                  className="border-border"
                />
              </div>

              <div className="md:col-span-2">
                <AdminMediaUploadField
                  id="legacy-event-cover"
                  label="Ảnh bìa"
                  value={draft.image}
                  onChange={(value) => handleDraftChange("image", value)}
                  helper="Chọn ảnh từ thiết bị. Hệ thống sẽ tự động tải lên và lưu."
                  previewAlt={draft.name || "Ảnh bìa sự kiện"}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-body-sm font-semibold text-foreground">Thời gian bắt đầu</label>
                <Input
                  type="datetime-local"
                  value={draft.startAt.slice(0, 16)}
                  onChange={(event) => handleDraftChange("startAt", event.target.value)}
                  className="border-border"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-body-sm font-semibold text-foreground">Thời gian kết thúc</label>
                <Input
                  type="datetime-local"
                  value={draft.endAt.slice(0, 16)}
                  onChange={(event) => handleDraftChange("endAt", event.target.value)}
                  className="border-border"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-body-sm font-semibold text-foreground">Hạn đăng ký</label>
                <Input
                  type="datetime-local"
                  value={draft.registrationDeadline.slice(0, 16)}
                  onChange={(event) => handleDraftChange("registrationDeadline", event.target.value)}
                  className="border-border"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-body-sm font-semibold text-foreground">Sức chứa</label>
                <Input
                  type="number"
                  min={1}
                  value={draft.capacity}
                  onChange={(event) => handleDraftChange("capacity", Number(event.target.value) || 0)}
                  className="border-border"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-body-sm font-semibold text-foreground">Trạng thái</label>
                <NativeSelect
                  value={draft.status}
                  onChange={(event) => handleDraftChange("status", event.target.value as EventStatus)}
                  className="border-border bg-card"
                >
                  <option value="draft">Bản nháp</option>
                  <option value="registering">Đang mở đăng ký</option>
                  <option value="upcoming">Sắp diễn ra</option>
                  <option value="ended">Đã kết thúc</option>
                </NativeSelect>
              </div>
              <div className="space-y-1.5">
                <label className="text-body-sm font-semibold text-foreground">Nhãn chi phí</label>
                <Input
                  type="text"
                  value={draft.cost}
                  onChange={(event) => handleDraftChange("cost", event.target.value)}
                  className="border-border"
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-body-sm font-semibold text-foreground">Địa điểm</label>
                <Input
                  type="text"
                  value={draft.location}
                  onChange={(event) => handleDraftChange("location", event.target.value)}
                  className="border-border"
                />
              </div>
            </div>

            <div className="mt-6 rounded-3xl border border-border bg-muted p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Lịch trình</p>
                  <h5 className="mt-2 text-body-lg font-bold tracking-title text-foreground">Lên luồng nội dung phiên</h5>
                </div>
                <button
                  type="button"
                  onClick={handleAddAgendaItem}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-body-sm font-semibold text-muted-foreground transition-colors hover:bg-primary-soft/60"
                >
                  <Plus className="h-4 w-4" />
                  Thêm mục
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {draft.agenda.map((item, index) => (
                  <div key={item.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-body-sm font-bold text-foreground">Mục agenda {index + 1}</p>
                      <button
                        type="button"
                        onClick={() => handleRemoveAgendaItem(item.id)}
                        className="text-caption font-bold text-destructive transition-colors hover:text-destructive"
                      >
                        Xóa
                      </button>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <Input
                        type="time"
                        value={item.startTime}
                        onChange={(event) => handleAgendaChange(item.id, "startTime", event.target.value)}
                        className="border-border"
                      />
                      <Input
                        type="time"
                        value={item.endTime}
                        onChange={(event) => handleAgendaChange(item.id, "endTime", event.target.value)}
                        className="border-border"
                      />
                      <Input
                        type="text"
                        value={item.title}
                        onChange={(event) => handleAgendaChange(item.id, "title", event.target.value)}
                        placeholder="Tiêu đề phiên"
                        className="border-border md:col-span-2"
                      />
                      <Textarea
                        rows={3}
                        value={item.description}
                        onChange={(event) => handleAgendaChange(item.id, "description", event.target.value)}
                        placeholder="Nội dung chính của mục agenda"
                        className="border-border md:col-span-2"
                      />
                      <Input
                        type="text"
                        value={item.speaker ?? ""}
                        onChange={(event) => handleAgendaChange(item.id, "speaker", event.target.value)}
                        placeholder="Diễn giả hoặc người phụ trách"
                        className="border-border md:col-span-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-3xl border border-border bg-muted p-5">
              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Diễn giả</p>
              <p className="mt-2 text-body-sm text-muted-foreground">Nhập mỗi diễn giả hoặc người dẫn trên một dòng.</p>
              <Textarea
                rows={4}
                value={draft.speakers.join("\n")}
                onChange={(event) => handleDraftChange("speakers", normalizeSpeakerList(event.target.value))}
                className="mt-4 border-border bg-card"
                placeholder="Diễn giả 1&#10;Diễn giả 2"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Hàng đợi điểm danh</p>
                <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                  {selectedEvent ? `${selectedEvent.registrations.length} vé cho ${selectedEvent.name}` : "Chọn sự kiện để xem vé"}
                </h4>
              </div>
              <QrCode className="h-5 w-5 text-primary" />
            </div>

            {selectedEvent ? (
              <div className="mt-5 space-y-4">
                {selectedEvent.registrations.length > 0 ? (
                  selectedEvent.registrations.map((registration) => (
                    <div key={registration.id} className="rounded-2xl border border-border bg-muted p-4">
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[100px_minmax(0,1fr)]">
                        <PixelQrCode
                          code={registration.qrCode}
                          className="rounded-2xl border border-border bg-card p-2.5 shadow-sm"
                        />
                        <div className="space-y-4">
                          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <div>
                              <h5 className="text-body font-bold text-foreground">{registration.scholarName}</h5>
                              <p className="mt-1 text-body-sm text-muted-foreground">{registration.scholarEmail}</p>
                              <p className="mt-2 font-mono text-caption font-semibold text-muted-foreground">{registration.qrCode}</p>
                            </div>
                            <span className={`inline-flex rounded-full border px-3 py-1.5 text-caption font-bold uppercase tracking-eyebrow ${getAttendanceTone(registration.attendanceStatus)}`}>
                              {getAttendanceStatusLabel(registration.attendanceStatus)}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {(["REGISTERED", "ATTENDED", "ABSENT"] as EventAttendanceStatus[]).map((status) => (
                              <span
                                key={status}
                                className={`rounded-2xl px-3 py-2 text-caption font-bold ${
                                  registration.attendanceStatus === status
                                    ? "bg-primary text-primary-foreground"
                                    : "border border-border bg-card text-muted-foreground"
                                }`}
                              >
                                {getAttendanceStatusLabel(status)}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-center">
                    <Users className="mx-auto h-10 w-10 text-border" />
                    <h5 className="mt-4 text-body-lg font-bold text-foreground">Chưa có đăng ký</h5>
                    <p className="mt-2 text-body-sm text-muted-foreground">Khi học giả đăng ký, vé và điều khiển điểm danh sẽ xuất hiện tại đây.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-border bg-muted p-6 text-center">
                <Clock3 className="mx-auto h-10 w-10 text-border" />
                <h5 className="mt-4 text-body-lg font-bold text-foreground">Tạo hoặc chọn sự kiện</h5>
                <p className="mt-2 text-body-sm text-muted-foreground">Không gian đăng ký và điểm danh sẽ hoạt động khi có một sự kiện được chọn.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <AdminConfirmReasonDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Xóa sự kiện"
        description={selectedEvent ? `Bạn đang xóa sự kiện "${selectedEvent.name}". Thao tác này cũng sẽ xóa trạng thái đăng ký cục bộ trong phiên frontend hiện tại.` : "Bạn đang xóa sự kiện."}
        confirmLabel="Xóa sự kiện"
        destructive
        reasonLabel="Ghi chú nội bộ"
        reasonPlaceholder="Ví dụ: Sự kiện bị hủy hoặc nhập trùng..."
        reasonHelper="Ghi chú chỉ dùng để xác nhận thao tác trong giao diện, không thay đổi API hiện có."
        onConfirm={() => {
          void handleDelete();
        }}
        pending={saving}
      />
    </div>
  );
}
