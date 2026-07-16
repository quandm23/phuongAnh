import type { Metadata } from "next";
import { LazyAdminRoutePage } from "@/features/admin/components/LazyAdminRoutePage";

export const metadata: Metadata = {
  title: "Sự kiện",
};

export default function AdminEventsPage() {
  return <LazyAdminRoutePage tab="events" />;
}
