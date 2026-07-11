"use client";

import { motion } from "motion/react";
import { ContactPage } from "@/features/contact/components/ContactPage";

export default function ContactRoute() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <ContactPage />
    </motion.div>
  );
}
