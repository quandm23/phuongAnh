"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/services/auth/authStore";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    useAuthStore.getState().refresh().catch(() => {
      useAuthStore.getState().clearAuth();
    });
  }, []);

  return children;
}
