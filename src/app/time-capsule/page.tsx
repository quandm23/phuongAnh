"use client";

import { motion } from "motion/react";
import { TimeCapsulePage } from "@/features/time-capsule/components/TimeCapsulePage";

export default function TimeCapsuleRoute() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <TimeCapsulePage />
    </motion.div>
  );
}
