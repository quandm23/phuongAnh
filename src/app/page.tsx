import type { Metadata } from "next";
import { HomeRouteClient } from "@/app/HomeRouteClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "YOU BELONG - Tinh Hoa Map",
  description: "Không gian cộng đồng dành cho học giả FPT Digital Talent Scholarship.",
};

export default function HomePage() {
  return <HomeRouteClient />;
}
