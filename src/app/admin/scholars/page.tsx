import type { Metadata } from "next";
import { LazyAdminRoutePage } from "@/features/admin/components/LazyAdminRoutePage";

export const metadata: Metadata = {
  title: "Học giả",
};

export default function AdminScholarsPage() {
  return <LazyAdminRoutePage tab="scholars" />;
}
