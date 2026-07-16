"use client";

import type { ReactNode } from "react";
import { m } from "motion/react";
import { slidePreset } from "@/lib/motion";

interface RouteTransitionProps {
  children: ReactNode;
}

export function RouteTransition({ children }: RouteTransitionProps) {
  return (
    <m.div
      {...slidePreset}
    >
      {children}
    </m.div>
  );
}
