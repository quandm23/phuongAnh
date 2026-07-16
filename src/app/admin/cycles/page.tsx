import type { Metadata } from "next";
import { LazyAdminRoutePage } from "@/features/admin/components/LazyAdminRoutePage";

export const metadata: Metadata = {
  title: "Khóa học bổng",
};

export default function AdminCyclesPage() {
  return <LazyAdminRoutePage tab="cycles" />;
}
