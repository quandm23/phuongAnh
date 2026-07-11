"use client";

import { motion } from "motion/react";
import { useAppContext } from "@/providers/AppContext";
import { MapPage } from "@/features/map/components/MapPage";
import {
  useCreateMyPin,
  useInfiniteMapPins,
  useMapCycles,
  useMapIslands,
  useMapProvinces,
} from "@/features/map/hooks/useMapQueries";
import { scholarFromMapPin } from "@/services/adapters/legacyAdapters";

export default function MapRoute() {
  const { currentUser } = useAppContext();
  const pinsQuery = useInfiniteMapPins({ size: 50 });
  const provincesQuery = useMapProvinces();
  const islandsQuery = useMapIslands();
  const cyclesQuery = useMapCycles();
  const createPinMutation = useCreateMyPin();

  const pins = pinsQuery.data?.pages.flatMap((page) => page.content) ?? [];
  const scholars = pins.map(scholarFromMapPin);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <MapPage
        scholars={scholars}
        provinces={provincesQuery.data ?? []}
        islands={islandsQuery.data ?? []}
        cycles={cyclesQuery.data ?? []}
        isLoading={pinsQuery.isLoading}
        errorMessage={pinsQuery.error instanceof Error ? pinsQuery.error.message : null}
        onCreatePin={(draft) => createPinMutation.mutateAsync(draft)}
        onLoadMore={
          pinsQuery.hasNextPage
            ? () => {
                void pinsQuery.fetchNextPage();
              }
            : undefined
        }
        currentUser={currentUser}
      />
    </motion.div>
  );
}
