import { QueryClient } from "@tanstack/react-query";
import { queryGcTime, queryStaleTime } from "@/config/queryPolicy";

function getErrorStatus(error: unknown) {
  return typeof error === "object" && error !== null && "status" in error
    ? Number((error as { status?: unknown }).status)
    : 0;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: queryStaleTime.short,
      gcTime: queryGcTime.medium,
      refetchOnWindowFocus: false,
      refetchOnReconnect: "always",
      retry: (failureCount, error) => {
        if ([400, 401, 403, 404, 409, 422, 429].includes(getErrorStatus(error))) {
          return false;
        }

        return failureCount < 2;
      },
      retryDelay: (attemptIndex) => Math.min(1_000 * 2 ** attemptIndex, 8_000),
    },
    mutations: {
      retry: false,
    },
  },
});
