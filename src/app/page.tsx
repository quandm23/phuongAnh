"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { LandingSection } from "@/features/home/components/LandingSection";
import { useEvents } from "@/features/events/hooks/useEventQueries";
import { toLegacyEvent } from "@/services/adapters/legacyAdapters";

export default function HomePage() {
  const router = useRouter();
  const eventsQuery = useEvents({ size: 6, sort: "startAt", direction: "ASC" });
  const events = eventsQuery.data?.content.map(toLegacyEvent) ?? [];

  const featuredEvent =
    events.find((event) => event.status === "registering") || events[0];

  const handleNavigate = (view: string) => {
    if (view === "landing") {
      router.push("/");
    } else if (view === "auth") {
      router.push("/auth/login");
    } else {
      router.push(`/${view}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <LandingSection
        onNavigate={handleNavigate}
        featuredEvent={featuredEvent}
        testimonials={[]}
      />
    </motion.div>
  );
}
