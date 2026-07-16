import type { Metadata } from "next";
import { DashboardRouteClient } from "@/app/dashboard/DashboardRouteClient";

export const metadata: Metadata = {
  title: "Hồ sơ học giả | YOU BELONG",
  description: "Quản lý hồ sơ học giả, avatar, quyền riêng tư và dấu ấn cộng đồng.",
};

export default function DashboardRoute() {
  return <DashboardRouteClient />;
}
