"use client";

import { useParams } from "next/navigation";
import { EventDetailApiPage } from "@/features/events/components/EventApiPages";

export default function EventDetailRoute() {
  const { eventId } = useParams<{ eventId: string }>();
  return <EventDetailApiPage eventId={eventId} />;
}
