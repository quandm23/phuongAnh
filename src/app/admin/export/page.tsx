import type { Metadata } from "next";
import { LazyAdminRoutePage } from "@/features/admin/components/LazyAdminRoutePage";

export const metadata: Metadata = {
  title: "Xuất bản",
};

export default function AdminExportPage() {
  return <LazyAdminRoutePage tab="export" />;
}
