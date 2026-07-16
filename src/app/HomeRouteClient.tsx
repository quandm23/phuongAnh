"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { queryGcTime, queryStaleTime } from "@/config/queryPolicy";
import { eventQueryKeys, useEvents } from "@/features/events/hooks/useEventQueries";
import { LandingErrorBoundary } from "@/features/home/components/LandingErrorBoundary";
import { LandingLoadingFallback } from "@/features/home/components/LandingFallback";
import { mapQueryKeys } from "@/features/map/hooks/useMapQueries";
import { youRadioQueryKeys } from "@/features/podcasts/hooks/useYouRadioQueries";
import { toLegacyEvent } from "@/services/adapters/legacyAdapters";
import { listEvents } from "@/services/events/eventService";
import { listMapCycles, listMapIslands, listMapPins, listMapProvinces } from "@/services/map/mapService";
import { listFeaturedYouRadioEpisodes, listYouRadioCategories, listYouRadioEpisodes } from "@/services/you-radio/youRadioService";
import { RouteTransition } from "@/shared/components/RouteTransition";
import type { Event } from "@/types/app";
import type { EventResponse } from "@/types/event";

const LandingSection = dynamic(
  () => import("@/features/home/components/LandingSection").then((module) => module.LandingSection),
  {
    loading: () => <LandingLoadingFallback />,
  },
);

function toSafeLegacyEvents(content: unknown): Event[] {
  if (!Array.isArray(content)) {
    return [];
  }

  return content.flatMap((item) => {
    try {
      return [toLegacyEvent(item as EventResponse)];
    } catch (error) {
      console.warn("Skipped invalid event payload on landing", error);
      return [];
    }
  });
}

export function HomeRouteClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const eventsQuery = useEvents({ size: 6, sort: "startAt", direction: "ASC" });
  const events = toSafeLegacyEvents(eventsQuery.data?.content);

  const featuredEvent =
    events.find((event) => event.status === "registering") || events[0];

  useEffect(() => {
    router.prefetch("/map");
    router.prefetch("/events");
    router.prefetch("/podcasts");
    router.prefetch("/auth/login");

    const prefetchTimer = window.setTimeout(() => {
      void Promise.allSettled([
        queryClient.prefetchQuery({
          queryKey: eventQueryKeys.list({ size: 24 }),
          queryFn: () => listEvents({ size: 24 }),
          staleTime: queryStaleTime.medium,
          gcTime: queryGcTime.medium,
        }),
        queryClient.prefetchQuery({
          queryKey: mapQueryKeys.provinces(),
          queryFn: listMapProvinces,
          staleTime: queryStaleTime.masterData,
          gcTime: queryGcTime.masterData,
        }),
        queryClient.prefetchQuery({
          queryKey: mapQueryKeys.islands(),
          queryFn: listMapIslands,
          staleTime: queryStaleTime.masterData,
          gcTime: queryGcTime.masterData,
        }),
        queryClient.prefetchQuery({
          queryKey: mapQueryKeys.cycles(),
          queryFn: listMapCycles,
          staleTime: queryStaleTime.long,
          gcTime: queryGcTime.long,
        }),
        queryClient.prefetchInfiniteQuery({
          queryKey: mapQueryKeys.pins({ size: 50 }),
          queryFn: ({ pageParam }) => listMapPins({ size: 50, page: Number(pageParam ?? 0) }),
          initialPageParam: 0,
          staleTime: queryStaleTime.medium,
          gcTime: queryGcTime.medium,
        }),
        queryClient.prefetchQuery({
          queryKey: youRadioQueryKeys.categories(),
          queryFn: listYouRadioCategories,
          staleTime: queryStaleTime.masterData,
          gcTime: queryGcTime.masterData,
        }),
        queryClient.prefetchQuery({
          queryKey: youRadioQueryKeys.featured(3),
          queryFn: () => listFeaturedYouRadioEpisodes(3),
          staleTime: queryStaleTime.medium,
          gcTime: queryGcTime.medium,
        }),
        queryClient.prefetchQuery({
          queryKey: youRadioQueryKeys.episodes({ size: 12 }),
          queryFn: () => listYouRadioEpisodes({ size: 12 }),
          staleTime: queryStaleTime.medium,
          gcTime: queryGcTime.medium,
        }),
      ]);
    }, 250);

    return () => window.clearTimeout(prefetchTimer);
  }, [queryClient, router]);

  const handleNavigate = (view: string) => {
    if (view === "landing") {
      router.push("/");
    } else if (view === "auth") {
      router.push("/auth/login");
    } else {
      router.push(`/${view}`);
    }
  };

  return (
    <LandingErrorBoundary>
      <RouteTransition>
        <LandingSection
          onNavigate={handleNavigate}
          featuredEvent={featuredEvent}
          testimonials={[]}
        />
      </RouteTransition>
    </LandingErrorBoundary>
  );
}
