import type { Metadata } from "next";
import { GalleryRouteClient } from "@/app/gallery/GalleryRouteClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Thư viện | YOU BELONG",
  description: "Khoảnh khắc hình ảnh và video từ cộng đồng YOU BELONG.",
};

export default function GalleryRoute() {
  return <GalleryRouteClient />;
}
