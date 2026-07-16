"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/providers/AppContext";
import { DashboardPage } from "@/features/dashboard/components/DashboardPage";
import { RouteTransition } from "@/shared/components/RouteTransition";

export function DashboardRouteClient() {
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
        <p className="text-body-sm font-medium text-muted-foreground">
          Đang kiểm tra phiên đăng nhập...
        </p>
      </div>
    );
  }

  return (
    <RouteTransition>
      <DashboardPage
        user={currentUser}
        onLogout={async () => {
          await handleLogout();
          router.push("/");
        }}
        onUpdateUser={handleUpdateUser}
      />
    </RouteTransition>
  );
}
