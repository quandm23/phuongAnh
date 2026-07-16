"use client";

import { useCallback, useMemo } from "react";
import { m } from "motion/react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import type { AdminTab } from "@/features/admin/components/AdminPanel";
import { AdminAccessGuard } from "@/features/admin/components/AdminAccessGuard";
import { ADMIN_ROUTES } from "@/features/admin/config/adminRoutes";
import {
  useApproveAdminPin,
  useAdminCycles,
  useAdminIslands,
  useAdminPins,
  useAdminScholars,
  useApproveScholar,
  useRejectAdminPin,
  useRejectScholar,
  useUpdateAdminCycle,
} from "@/features/admin/hooks/useAdminQueries";
import { useCreateEvent, useDeleteEvent, useEvents, useUpdateEvent } from "@/features/events/hooks/useEventQueries";
import {
  scholarFromProfile,
  toLegacyEvent,
} from "@/services/adapters/legacyAdapters";
import type { EventDraft, MapCycle, MapPin } from "@/types/app";
import type { EventStatus, EventUpsertRequest } from "@/types/event";
import { slidePreset } from "@/lib/motion";

interface AdminRoutePageProps {
  tab: AdminTab;
}

const AdminPanel = dynamic(
  () => import("@/features/admin/components/AdminPanel").then((mod) => mod.AdminPanel),
  {
    loading: () => (
      <div className="w-full space-y-6 px-6 py-10 lg:px-8">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-3xl bg-primary-soft" />
        ))}
      </div>
    ),
  },
);

function toApiStatus(status: EventDraft["status"]): EventStatus {
  switch (status) {
    case "registering":
      return "REGISTRATION_OPEN";
    case "ended":
      return "ENDED";
    case "upcoming":
      return "UPCOMING";
    case "draft":
    default:
      return "DRAFT";
  }
}

function toIsoDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function combineDateAndTime(dateValue: string, timeValue: string) {
  const base = new Date(dateValue);
  if (Number.isNaN(base.getTime())) {
    return toIsoDateTime(dateValue);
  }
  const [hours = "0", minutes = "0"] = timeValue.split(":");
  base.setHours(Number(hours), Number(minutes), 0, 0);
  return base.toISOString();
}

function toEventPayload(draft: EventDraft): EventUpsertRequest {
  return {
    title: draft.name.trim(),
    slug: null,
    description: draft.desc.trim(),
    coverImageUrl: draft.image.trim() || null,
    locationName: draft.location.trim(),
    locationAddress: null,
    startAt: toIsoDateTime(draft.startAt),
    endAt: toIsoDateTime(draft.endAt),
    registrationDeadline: toIsoDateTime(draft.registrationDeadline),
    capacity: draft.capacity,
    status: toApiStatus(draft.status),
    agenda: draft.agenda.map((item, index) => ({
      title: item.title.trim(),
      description: item.description.trim(),
      startAt: combineDateAndTime(draft.startAt, item.startTime),
      endAt: combineDateAndTime(draft.startAt, item.endTime),
      displayOrder: index + 1,
    })),
    speakers: draft.speakers.map((speaker, index) => ({
      fullName: speaker,
      title: null,
      organization: null,
      avatarUrl: null,
      bio: null,
      displayOrder: index + 1,
    })),
    gallery: [],
  };
}

function toCyclePayload(cycle: MapCycle, nextStatus: string) {
  return {
    code: cycle.code,
    name: cycle.name,
    slug: cycle.slug,
    startYear: Number(cycle.startYear),
    endYear: Number(cycle.endYear),
    status: nextStatus,
    displayOrder: Number(cycle.displayOrder),
  };
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Không thể xử lý yêu cầu quản trị.";
}

export function AdminRoutePage({ tab }: AdminRoutePageProps) {
  const scholarsQuery = useAdminScholars({ size: 100 });
  const cyclesQuery = useAdminCycles({ size: 100, sort: "displayOrder", direction: "ASC" });
  const islandsQuery = useAdminIslands({ size: 100, sort: "displayOrder", direction: "ASC" });
  const pinsQuery = useAdminPins({ size: 100 });
  const eventsQuery = useEvents({ size: 50, sort: "startAt", direction: "ASC" });
  const approveScholarMutation = useApproveScholar();
  const rejectScholarMutation = useRejectScholar();
  const createEventMutation = useCreateEvent();
  const updateEventMutation = useUpdateEvent();
  const deleteEventMutation = useDeleteEvent();
  const updateCycleMutation = useUpdateAdminCycle();
  const approvePinMutation = useApproveAdminPin();
  const rejectPinMutation = useRejectAdminPin();

  const scholars = useMemo(
    () => scholarsQuery.data?.content.map(scholarFromProfile) ?? [],
    [scholarsQuery.data],
  );
  const events = useMemo(
    () => eventsQuery.data?.content.map(toLegacyEvent) ?? [],
    [eventsQuery.data],
  );
  const cycles = useMemo(() => cyclesQuery.data?.content ?? [], [cyclesQuery.data]);
  const islands = useMemo(() => islandsQuery.data?.content ?? [], [islandsQuery.data]);
  const pins = useMemo(
    () =>
      (pinsQuery.data?.content ?? []).map((pin) => ({
        ...pin,
        scholarDisplayName: pin.scholarName,
        avatarUrl: "",
        headline: pin.note,
        ownedByCurrentUser: false,
        verification: { status: "PENDING", verified: false, verifiedAt: null },
      })) as MapPin[],
    [pinsQuery.data],
  );

  const isLoading =
    scholarsQuery.isLoading ||
    cyclesQuery.isLoading ||
    islandsQuery.isLoading ||
    pinsQuery.isLoading ||
    eventsQuery.isLoading;

  const error = scholarsQuery.error || cyclesQuery.error || islandsQuery.error || pinsQuery.error || eventsQuery.error;
  const eventMutationPending = createEventMutation.isPending || updateEventMutation.isPending || deleteEventMutation.isPending;
  const pinMutationPending = approvePinMutation.isPending || rejectPinMutation.isPending;

  const handleCreateEvent = useCallback(async (draft: EventDraft) => {
    try {
      const event = await createEventMutation.mutateAsync(toEventPayload(draft));
      toast.success("Đã tạo sự kiện.");
      return event.id;
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }, [createEventMutation]);

  const handleUpdateEvent = useCallback(async (eventId: string, draft: EventDraft) => {
    try {
      await updateEventMutation.mutateAsync({ eventId, payload: toEventPayload(draft) });
      toast.success("Đã cập nhật sự kiện.");
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }, [updateEventMutation]);

  const handleDeleteEvent = useCallback(async (eventId: string) => {
    try {
      await deleteEventMutation.mutateAsync(eventId);
      toast.success("Đã xóa sự kiện.");
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }, [deleteEventMutation]);

  const handleAdvanceCycle = useCallback((cycle: MapCycle, nextStatus: string) => {
    void updateCycleMutation
      .mutateAsync({ cycleId: cycle.id, payload: toCyclePayload(cycle, nextStatus) })
      .then(() => toast.success("Đã cập nhật trạng thái khóa."))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [updateCycleMutation]);

  const handleApprovePin = useCallback((pinId: string) => {
    void approvePinMutation
      .mutateAsync({ pinId })
      .then(() => toast.success("Đã duyệt ghim."))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [approvePinMutation]);

  const handleRejectPin = useCallback((pinId: string, reason?: string) => {
    void rejectPinMutation
      .mutateAsync({ pinId, reason })
      .then(() => toast.success("Đã từ chối ghim."))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [rejectPinMutation]);

  const handleApproveScholar = useCallback((scholarId: string) => {
    void approveScholarMutation
      .mutateAsync(scholarId)
      .then(() => toast.success("Đã duyệt xác minh học giả."))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [approveScholarMutation]);

  const handleRejectScholar = useCallback((scholarId: string) => {
    void rejectScholarMutation
      .mutateAsync({ scholarId })
      .then(() => toast.success("Đã từ chối xác minh học giả."))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [rejectScholarMutation]);

  return (
    <AdminAccessGuard allowedRoles={ADMIN_ROUTES[tab].allowedRoles}>
      <m.div
        {...slidePreset}
      >
        {isLoading ? (
          <div className="w-full space-y-6 px-6 py-10 lg:px-8">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-36 animate-pulse rounded-3xl bg-primary-soft" />
            ))}
          </div>
        ) : error ? (
          <div className="mx-auto max-w-3xl px-6 py-16">
            <div className="rounded-3xl border border-destructive/20 bg-destructive/10 p-6 text-body-sm font-semibold text-destructive">
              {error instanceof Error ? error.message : "Không thể tải dữ liệu quản trị."}
            </div>
          </div>
        ) : (
          <AdminPanel
            activeTab={tab}
            scholars={scholars}
            events={events}
            cycles={cycles}
            islands={islands}
            pins={pins}
            eventMutationPending={eventMutationPending}
            onCreateEvent={handleCreateEvent}
            onUpdateEvent={handleUpdateEvent}
            onDeleteEvent={handleDeleteEvent}
            cycleMutationPending={updateCycleMutation.isPending}
            onAdvanceCycle={handleAdvanceCycle}
            pinMutationPending={pinMutationPending}
            onApprovePin={handleApprovePin}
            onRejectPin={handleRejectPin}
            onApproveScholar={handleApproveScholar}
            onRejectScholar={handleRejectScholar}
          />
        )}
      </m.div>
    </AdminAccessGuard>
  );
}
