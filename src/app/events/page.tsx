import type { Metadata } from "next";
import { EventsRouteClient } from "@/app/events/EventsRouteClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Sự kiện | YOU BELONG",
  description: "Khám phá và đăng ký các sự kiện cộng đồng YOU BELONG.",
};

export default function EventsRoute() {
  return <EventsRouteClient />;
}
