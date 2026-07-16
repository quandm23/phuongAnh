import type { Metadata } from "next";
import { ContactPage } from "@/features/contact/components/ContactPage";
import { RouteTransition } from "@/shared/components/RouteTransition";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Liên hệ | YOU BELONG",
  description: "Gửi liên hệ đến đội ngũ YOU BELONG - Tinh Hoa Map.",
};

export default function ContactRoute() {
  return (
    <RouteTransition>
      <ContactPage />
    </RouteTransition>
  );
}
