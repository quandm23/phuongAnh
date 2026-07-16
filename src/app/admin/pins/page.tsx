import type { Metadata } from "next";
import { LazyAdminRoutePage } from "@/features/admin/components/LazyAdminRoutePage";

export const metadata: Metadata = {
  title: "Kiểm duyệt ghim",
};

export default function AdminPinsPage() {
  return <LazyAdminRoutePage tab="pins" />;
}
