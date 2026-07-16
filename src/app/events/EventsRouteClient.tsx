"use client";

import dynamic from "next/dynamic";

const EventList = dynamic(
  () => import("@/features/events/components/EventApiPages").then((mod) => mod.EventListApiPage),
  {
    loading: () => (
      <main className="mx-auto max-w-[1480px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-56 animate-pulse rounded-3xl bg-primary-soft" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-3xl bg-muted" />
          ))}
        </div>
      </main>
    ),
  },
);

export function EventsRouteClient() {
  return <EventList />;
}
