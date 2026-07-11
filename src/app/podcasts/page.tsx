"use client";

import { motion } from "motion/react";
import { PodcastsPage } from "@/features/podcasts/components/PodcastsPage";

export default function PodcastsRoute() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <PodcastsPage podcasts={[]} />
    </motion.div>
  );
}
