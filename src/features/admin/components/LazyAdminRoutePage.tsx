"use client";

import dynamic from "next/dynamic";
import type { AdminTab } from "@/features/admin/components/AdminPanel";

interface LazyAdminRoutePageProps {
  tab: AdminTab;
}

const AdminRoutePage = dynamic(
  () => import("@/features/admin/components/AdminRoutePage").then((mod) => mod.AdminRoutePage),
  {
    loading: () => (
      <main className="mx-auto max-w-[1480px] space-y-6 px-6 py-10 lg:px-8">
        <div className="h-44 animate-pulse rounded-3xl bg-primary-soft" />
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <div className="h-[520px] animate-pulse rounded-3xl bg-muted" />
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-3xl bg-muted" />
            ))}
          </div>
        </div>
      </main>
    ),
  },
);

export function LazyAdminRoutePage({ tab }: LazyAdminRoutePageProps) {
  return <AdminRoutePage tab={tab} />;
}
