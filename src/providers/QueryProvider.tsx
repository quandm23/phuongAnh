"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/services/query/queryClient";
import type { ChildrenProps } from "@/types/app";

export function QueryProvider({ children }: ChildrenProps) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
