"use client";

import { motion } from "motion/react";
import { AboutPage } from "@/features/about/components/AboutPage";

export default function AboutRoute() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <AboutPage />
    </motion.div>
  );
}
