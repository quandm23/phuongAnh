"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ChildrenProps } from "@/types/app";
import { AppContextProvider } from "./AppContext";
import { AuthBootstrap } from "./AuthBootstrap";
import { QueryProvider } from "./QueryProvider";
import { ThemeProvider } from "./ThemeProvider";
import { Toaster } from "@/components/ui/sonner";

const loadFeatures = () => import("motion/react").then((res) => res.domMax);

export function AppProviders({ children }: ChildrenProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
      storageKey="tinhhoa-theme"
    >
      <QueryProvider>
        <AuthBootstrap>
          <AppContextProvider>
            <LazyMotion features={loadFeatures}>
              <MotionConfig reducedMotion="user">
                {children}
              </MotionConfig>
            </LazyMotion>
            <Toaster richColors position="top-right" />
          </AppContextProvider>
        </AuthBootstrap>
      </QueryProvider>
    </ThemeProvider>
  );
}
