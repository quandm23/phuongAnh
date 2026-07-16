import type { Metadata } from "next";
import { LazyAdminRoutePage } from "@/features/admin/components/LazyAdminRoutePage";

export const metadata: Metadata = {
  title: "Tổng quan",
};

export default function AdminDashboardPage() {
  return <LazyAdminRoutePage tab="overview" />;
}
