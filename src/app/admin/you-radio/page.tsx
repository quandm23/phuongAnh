import type { Metadata } from "next";
import { AdminYouRadioRouteClient } from "@/app/admin/you-radio/AdminYouRadioRouteClient";

export const metadata: Metadata = {
  title: "YOU RADIO",
};

export default function AdminYouRadioRoute() {
  return <AdminYouRadioRouteClient />;
}
