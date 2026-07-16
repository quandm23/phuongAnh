"use client";

import dynamic from "next/dynamic";

const AdminYouRadioPage = dynamic(
  () => import("@/features/podcasts/components/AdminYouRadioPage").then((mod) => mod.AdminYouRadioPage),
  {
    loading: () => (
      <main className="mx-auto max-w-[1480px] space-y-6 px-6 py-10 lg:px-8">
        <div className="h-40 animate-pulse rounded-3xl bg-primary-soft" />
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
      </main>
    ),
  },
);

export function AdminYouRadioRouteClient() {
  return <AdminYouRadioPage />;
}
