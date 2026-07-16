import type { Metadata } from "next";
import { LazyAdminRoutePage } from "@/features/admin/components/LazyAdminRoutePage";

export const metadata: Metadata = {
  title: "Phân tích",
};

export default function AdminInsightsPage() {
  return <LazyAdminRoutePage tab="insights" />;
}
