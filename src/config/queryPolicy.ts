import { keepPreviousData } from "@tanstack/react-query";

export const queryStaleTime = {
  realtime: 15_000,
  short: 60_000,
  medium: 5 * 60_000,
  long: 30 * 60_000,
  masterData: 60 * 60_000,
} as const;

export const queryGcTime = {
  short: 5 * 60_000,
  medium: 30 * 60_000,
  long: 2 * 60 * 60_000,
  masterData: 6 * 60 * 60_000,
} as const;

export const keepPreviousPageData = keepPreviousData;
