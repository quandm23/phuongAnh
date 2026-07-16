"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useEvents } from "@/features/events/hooks/useEventQueries";
import { RouteTransition } from "@/shared/components/RouteTransition";

const GalleryPage = dynamic(
  () => import("@/features/gallery/components/GalleryPage").then((mod) => mod.GalleryPage),
  {
    loading: () => (
      <main className="mx-auto max-w-[1480px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-52 animate-pulse rounded-3xl bg-primary-soft" />
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="mb-4 h-72 animate-pulse break-inside-avoid rounded-3xl bg-muted" />
          ))}
        </div>
      </main>
    ),
  },
);

export function GalleryRouteClient() {
  const eventsQuery = useEvents({ size: 50, sort: "startAt", direction: "DESC" });
  const albums = useMemo(
    () =>
      eventsQuery.data?.content
        .filter((event) => event.gallery.length > 0)
        .map((event) => ({
          id: event.id,
          title: event.title,
          date: new Date(event.startAt).toLocaleDateString("vi-VN"),
          desc: event.description,
          coverImage: event.gallery[0]?.imageUrl || event.coverImageUrl || "",
          images: event.gallery.map((item) => item.imageUrl),
        })) ?? [],
    [eventsQuery.data],
  );
  const errorMessage = useMemo(
    () => (eventsQuery.error instanceof Error ? eventsQuery.error.message : null),
    [eventsQuery.error],
  );

  return (
    <RouteTransition>
      <GalleryPage
        albums={albums}
        isLoading={eventsQuery.isLoading}
        errorMessage={errorMessage}
      />
    </RouteTransition>
  );
}
