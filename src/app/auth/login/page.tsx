"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useAppContext } from "@/providers/AppContext";
import { AuthPage } from "@/features/auth/components/AuthPage";

export default function LoginRoute() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useAppContext();

  useEffect(() => {
    if (currentUser) {
      router.replace("/dashboard");
    }
  }, [currentUser, router]);

  if (currentUser) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <AuthPage
        onLogin={(user) => {
          setCurrentUser(user);
          router.push("/dashboard");
        }}
        scholars={[]}
      />
    </motion.div>
  );
}
