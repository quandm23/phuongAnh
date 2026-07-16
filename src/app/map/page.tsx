import type { Metadata } from "next";
import { MapRouteClient } from "@/app/map/MapRouteClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Tinh Hoa Map | YOU BELONG",
  description: "Khám phá bản đồ cộng đồng học giả và sáu hòn đảo của YOU BELONG.",
};

export default function MapRoute() {
  return <MapRouteClient />;
}
