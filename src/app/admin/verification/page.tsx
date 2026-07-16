import type { Metadata } from "next";
import { LazyAdminRoutePage } from "@/features/admin/components/LazyAdminRoutePage";

export const metadata: Metadata = {
  title: "Xác minh",
};

export default function AdminVerificationPage() {
  return <LazyAdminRoutePage tab="verification" />;
}
