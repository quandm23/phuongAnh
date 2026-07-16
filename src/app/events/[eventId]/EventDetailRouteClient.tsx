"use client";

import dynamic from "next/dynamic";

interface EventDetailRouteClientProps {
  eventId: string;
}

const EventDetailApiPage = dynamic(
  () => import("@/features/events/components/EventApiPages").then((mod) => mod.EventDetailApiPage),
  {
    loading: () => (
      <main className="mx-auto max-w-[1480px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-3xl bg-primary-soft" />
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="h-96 animate-pulse rounded-3xl bg-muted" />
          <div className="h-96 animate-pulse rounded-3xl bg-muted" />
        </div>
      </main>
    ),
  },
);

export function EventDetailRouteClient({ eventId }: EventDetailRouteClientProps) {
  return <EventDetailApiPage eventId={eventId} />;
}
