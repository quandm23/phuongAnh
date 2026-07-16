import type { Metadata } from "next";
import { LazyAdminRoutePage } from "@/features/admin/components/LazyAdminRoutePage";

export const metadata: Metadata = {
  title: "Quản lý đảo",
};

export default function AdminIslandsPage() {
  return <LazyAdminRoutePage tab="islands" />;
}
