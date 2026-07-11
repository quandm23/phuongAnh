"use client";

import { motion } from "motion/react";
import { AdminPanel, type AdminTab } from "@/features/admin/components/AdminPanel";
import { AdminAccessGuard } from "@/features/admin/components/AdminAccessGuard";
import { ADMIN_ROUTES } from "@/features/admin/config/adminRoutes";
import {
  useAdminCycles,
  useAdminIslands,
  useAdminPins,
  useAdminScholars,
  useApproveScholar,
  useRejectScholar,
} from "@/features/admin/hooks/useAdminQueries";
import { useEvents } from "@/features/events/hooks/useEventQueries";
import {
  scholarFromProfile,
  toLegacyEvent,
} from "@/services/adapters/legacyAdapters";
import type { MapPin } from "@/types/app";

interface AdminRoutePageProps {
  tab: AdminTab;
}

export function AdminRoutePage({ tab }: AdminRoutePageProps) {
  const scholarsQuery = useAdminScholars({ size: 100 });
  const cyclesQuery = useAdminCycles({ size: 100, sort: "displayOrder", direction: "ASC" });
  const islandsQuery = useAdminIslands({ size: 100, sort: "displayOrder", direction: "ASC" });
  const pinsQuery = useAdminPins({ size: 100 });
  const eventsQuery = useEvents({ size: 50, sort: "startAt", direction: "ASC" });
  const approveScholarMutation = useApproveScholar();
  const rejectScholarMutation = useRejectScholar();

  const scholars = scholarsQuery.data?.content.map(scholarFromProfile) ?? [];
  const events = eventsQuery.data?.content.map(toLegacyEvent) ?? [];
  const cycles = cyclesQuery.data?.content ?? [];
  const islands = islandsQuery.data?.content ?? [];
  const pins = (pinsQuery.data?.content ?? []).map((pin) => ({
    ...pin,
    scholarDisplayName: pin.scholarName,
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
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
            onCreateEvent={() => ""}
            onUpdateEvent={() => undefined}
            onDeleteEvent={() => undefined}
            onUpdateEventAttendance={() => undefined}
            onApproveScholar={(scholarId) => {
              void approveScholarMutation.mutateAsync(scholarId);
            }}
            onRejectScholar={(scholarId) => {
              void rejectScholarMutation.mutateAsync({ scholarId });
            }}
          />
        )}
      </motion.div>
    </AdminAccessGuard>
  );
}
