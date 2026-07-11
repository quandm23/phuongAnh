"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useAppContext } from "@/providers/AppContext";
import { DashboardPage } from "@/features/dashboard/components/DashboardPage";

export default function DashboardRoute() {
  const router = useRouter();
  const { currentUser, handleLogout, handleUpdateUser } = useAppContext();

  useEffect(() => {
    if (!currentUser) {
      router.replace("/auth/login");
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-gray-500 font-medium">Đang kiểm tra phiên đăng nhập...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <DashboardPage
        user={currentUser}
        onLogout={async () => {
          await handleLogout();
          router.push("/");
        }}
        onUpdateUser={handleUpdateUser}
      />
    </motion.div>
  );
}
