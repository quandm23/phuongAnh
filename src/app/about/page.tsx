import type { Metadata } from "next";
import { AboutPage } from "@/features/about/components/AboutPage";
import { RouteTransition } from "@/shared/components/RouteTransition";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Về chúng tôi | YOU BELONG",
  description: "Tìm hiểu sứ mệnh cộng đồng của YOU BELONG - Tinh Hoa Map.",
};

export default function AboutRoute() {
  return (
    <RouteTransition>
      <AboutPage />
    </RouteTransition>
  );
}
