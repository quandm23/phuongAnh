import type { Metadata } from "next";
import { EventDetailRouteClient } from "@/app/events/[eventId]/EventDetailRouteClient";

interface EventDetailRouteProps {
  params: Promise<{ eventId: string }>;
}

export async function generateMetadata({ params }: EventDetailRouteProps): Promise<Metadata> {
  const { eventId } = await params;

  return {
    title: "Chi tiết sự kiện | YOU BELONG",
    description: `Thông tin chi tiết sự kiện ${eventId} trong cộng đồng YOU BELONG.`,
  };
}

export default async function EventDetailRoute({ params }: EventDetailRouteProps) {
  const { eventId } = await params;
  return <EventDetailRouteClient eventId={eventId} />;
}
