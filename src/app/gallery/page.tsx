"use client";

import { motion } from "motion/react";
import { GalleryPage } from "@/features/gallery/components/GalleryPage";
import { useEvents } from "@/features/events/hooks/useEventQueries";

export default function GalleryRoute() {
  const eventsQuery = useEvents({ size: 50, sort: "startAt", direction: "DESC" });
  const albums =
    eventsQuery.data?.content
      .filter((event) => event.gallery.length > 0)
      .map((event) => ({
        id: event.id,
        title: event.title,
        date: new Date(event.startAt).toLocaleDateString("vi-VN"),
        desc: event.description,
        coverImage: event.gallery[0]?.imageUrl || event.coverImageUrl || "",
        images: event.gallery.map((item) => item.imageUrl),
      })) ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <GalleryPage
        albums={albums}
        isLoading={eventsQuery.isLoading}
        errorMessage={eventsQuery.error instanceof Error ? eventsQuery.error.message : null}
      />
    </motion.div>
  );
}
