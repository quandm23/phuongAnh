"use client";

import dynamic from "next/dynamic";

const AdminEventApiPage = dynamic(
  () => import("@/features/events/components/AdminEventApiPage").then((mod) => mod.AdminEventApiPage),
  {
    loading: () => (
      <main className="mx-auto max-w-[1480px] space-y-6 px-6 py-10 lg:px-8">
        <div className="h-40 animate-pulse rounded-3xl bg-primary-soft" />
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
      </main>
    ),
  },
);

export function AdminEventsRouteClient() {
  return <AdminEventApiPage />;
}
