import type { Metadata } from "next";
import { TimeCapsulePage } from "@/features/time-capsule/components/TimeCapsulePage";
import { RouteTransition } from "@/shared/components/RouteTransition";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "Time Capsule | YOU BELONG",
  description: "Lưu giữ ký ức và lời nhắn cộng đồng trong hành trình YOU BELONG.",
};

export default function TimeCapsuleRoute() {
  return (
    <RouteTransition>
      <TimeCapsulePage />
    </RouteTransition>
  );
}
