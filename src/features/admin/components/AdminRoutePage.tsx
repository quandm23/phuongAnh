"use client";

import { motion } from "motion/react";
import { toast } from "sonner";
import { AdminPanel, type AdminTab } from "@/features/admin/components/AdminPanel";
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

interface AdminRoutePageProps {
  tab: AdminTab;
}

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

  const scholars = scholarsQuery.data?.content.map(scholarFromProfile) ?? [];
  const events = eventsQuery.data?.content.map(toLegacyEvent) ?? [];
  const cycles = cyclesQuery.data?.content ?? [];
  const islands = islandsQuery.data?.content ?? [];
  const pins = (pinsQuery.data?.content ?? []).map((pin) => ({
    ...pin,
    scholarDisplayName: pin.scholarName,
    avatarUrl: "",
    headline: pin.note,
    ownedByCurrentUser: false,
    verification: { status: "PENDING", verified: false, verifiedAt: null },
  })) as MapPin[];

  const isLoading =
    scholarsQuery.isLoading ||
    cyclesQuery.isLoading ||
    islandsQuery.isLoading ||
    pinsQuery.isLoading ||
    eventsQuery.isLoading;

  const error = scholarsQuery.error || cyclesQuery.error || islandsQuery.error || pinsQuery.error || eventsQuery.error;

  return (
    <AdminAccessGuard allowedRoles={ADMIN_ROUTES[tab].allowedRoles}>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {isLoading ? (
          <div className="mx-auto max-w-[1480px] space-y-6 px-6 py-10 lg:px-10">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-36 animate-pulse rounded-[28px] bg-emerald-50" />
            ))}
          </div>
        ) : error ? (
          <div className="mx-auto max-w-3xl px-6 py-16">
            <div className="rounded-[28px] border border-rose-100 bg-rose-50 p-6 text-sm font-semibold text-rose-700">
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
            eventMutationPending={createEventMutation.isPending || updateEventMutation.isPending || deleteEventMutation.isPending}
            onCreateEvent={async (draft) => {
              try {
                const event = await createEventMutation.mutateAsync(toEventPayload(draft));
                toast.success("Đã tạo sự kiện.");
                return event.id;
              } catch (error) {
                toast.error(getErrorMessage(error));
                throw error;
              }
            }}
            onUpdateEvent={async (eventId, draft) => {
              try {
                await updateEventMutation.mutateAsync({ eventId, payload: toEventPayload(draft) });
                toast.success("Đã cập nhật sự kiện.");
              } catch (error) {
                toast.error(getErrorMessage(error));
                throw error;
              }
            }}
            onDeleteEvent={async (eventId) => {
              try {
                await deleteEventMutation.mutateAsync(eventId);
                toast.success("Đã xóa sự kiện.");
              } catch (error) {
                toast.error(getErrorMessage(error));
                throw error;
              }
            }}
            cycleMutationPending={updateCycleMutation.isPending}
            onAdvanceCycle={(cycle, nextStatus) => {
              void updateCycleMutation
                .mutateAsync({ cycleId: cycle.id, payload: toCyclePayload(cycle, nextStatus) })
                .then(() => toast.success("Đã cập nhật trạng thái khóa."))
                .catch((error) => toast.error(getErrorMessage(error)));
            }}
            pinMutationPending={approvePinMutation.isPending || rejectPinMutation.isPending}
            onApprovePin={(pinId) => {
              void approvePinMutation
                .mutateAsync({ pinId })
                .then(() => toast.success("Đã duyệt ghim."))
                .catch((error) => toast.error(getErrorMessage(error)));
            }}
            onRejectPin={(pinId, reason) => {
              void rejectPinMutation
                .mutateAsync({ pinId, reason })
                .then(() => toast.success("Đã từ chối ghim."))
                .catch((error) => toast.error(getErrorMessage(error)));
            }}
            onApproveScholar={(scholarId) => {
              void approveScholarMutation
                .mutateAsync(scholarId)
                .then(() => toast.success("Đã duyệt xác minh học giả."))
                .catch((error) => toast.error(getErrorMessage(error)));
            }}
            onRejectScholar={(scholarId) => {
              void rejectScholarMutation
                .mutateAsync({ scholarId })
                .then(() => toast.success("Đã từ chối xác minh học giả."))
                .catch((error) => toast.error(getErrorMessage(error)));
            }}
          />
        )}
      </motion.div>
    </AdminAccessGuard>
  );
}
