"use client";

import { useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { useAppContext } from "@/providers/AppContext";
import {
  useCreateMyPin,
  useInfiniteMapPins,
  useMapCycles,
  useMapIslands,
  useMapProvinces,
} from "@/features/map/hooks/useMapQueries";
import { scholarFromMapPin } from "@/services/adapters/legacyAdapters";
import { RouteTransition } from "@/shared/components/RouteTransition";

const MapPage = dynamic(
  () => import("@/features/map/components/MapPage").then((mod) => mod.MapPage),
  {
    loading: () => (
      <main className="mx-auto max-w-[1480px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-3xl bg-primary-soft" />
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <div className="h-96 animate-pulse rounded-3xl bg-muted" />
          <div className="h-[520px] animate-pulse rounded-3xl bg-muted" />
        </div>
      </main>
    ),
  },
);

export function MapRouteClient() {
  const { currentUser } = useAppContext();
  const pinsQuery = useInfiniteMapPins({ size: 50 });
  const provincesQuery = useMapProvinces();
  const islandsQuery = useMapIslands();
  const cyclesQuery = useMapCycles();
  const createPinMutation = useCreateMyPin();

  const pins = useMemo(() => pinsQuery.data?.pages.flatMap((page) => page.content) ?? [], [pinsQuery.data]);
  const scholars = useMemo(() => pins.map(scholarFromMapPin), [pins]);
  const provinces = useMemo(() => provincesQuery.data ?? [], [provincesQuery.data]);
  const islands = useMemo(() => islandsQuery.data ?? [], [islandsQuery.data]);
  const cycles = useMemo(() => cyclesQuery.data ?? [], [cyclesQuery.data]);
  const errorMessage = useMemo(
    () => (pinsQuery.error instanceof Error ? pinsQuery.error.message : null),
    [pinsQuery.error],
  );
  const handleCreatePin = useCallback(
    (draft: Parameters<typeof createPinMutation.mutateAsync>[0]) => createPinMutation.mutateAsync(draft),
    [createPinMutation],
  );
  const handleLoadMore = useCallback(() => {
    void pinsQuery.fetchNextPage();
  }, [pinsQuery]);

  return (
    <RouteTransition>
      <MapPage
        scholars={scholars}
        provinces={provinces}
        islands={islands}
        cycles={cycles}
        isLoading={pinsQuery.isLoading}
        errorMessage={errorMessage}
        onCreatePin={handleCreatePin}
        onLoadMore={pinsQuery.hasNextPage ? handleLoadMore : undefined}
        currentUser={currentUser}
      />
    </RouteTransition>
  );
}
