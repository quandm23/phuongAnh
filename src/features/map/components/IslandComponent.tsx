"use client";

import { memo } from "react";
import { m, useReducedMotion } from "motion/react";
import {
  Compass,
  Crown,
  Gem,
  Mountain,
  Orbit,
  Sparkles,
  Trees,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { MapIsland } from "@/types/app";
import { cn } from "@/lib/utils";
import { revealTransition } from "@/lib/motion";

interface IslandComponentProps {
  island: MapIsland;
  scholarCount?: number;
  pinCount?: number;
  isActive?: boolean;
  onSelect?: (island: MapIsland) => void;
}

const iconRegistry: Record<string, LucideIcon> = {
  compass: Compass,
  crown: Crown,
  gem: Gem,
  island: Orbit,
  mountain: Mountain,
  sparkles: Sparkles,
  trees: Trees,
};

const islandPalette = [
  { iconClassName: "bg-primary", glowClassName: "bg-secondary/20" },
  { iconClassName: "bg-primary", glowClassName: "bg-primary/15" },
  { iconClassName: "bg-secondary", glowClassName: "bg-secondary/20" },
  { iconClassName: "bg-info", glowClassName: "bg-secondary/20" },
  { iconClassName: "bg-secondary-hover", glowClassName: "bg-secondary/20" },
  { iconClassName: "bg-primary-hover", glowClassName: "bg-primary/15" },
] as const;

function getIslandIcon(iconKey: string) {
  return iconRegistry[iconKey.toLowerCase()] ?? Orbit;
}

function getPalette(island: MapIsland) {
  const index = Math.max(0, (island.displayOrder || 1) - 1);
  return islandPalette[index % islandPalette.length];
}

function IslandComponentBase({
  island,
  scholarCount = 0,
  pinCount = 0,
  isActive = false,
  onSelect,
}: IslandComponentProps) {
  const Icon = getIslandIcon(island.iconKey);
  const shouldReduceMotion = useReducedMotion();
  const palette = getPalette(island);

  return (
    <m.button
      type="button"
      aria-pressed={isActive}
      aria-label={`Chọn đảo ${island.name}. Có ${scholarCount} học giả và ${pinCount} ghim.`}
      onClick={() => onSelect?.(island)}
      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
      transition={revealTransition}
      className={cn(
        "group min-h-full w-full overflow-hidden rounded-4xl border bg-card text-left shadow-xs transition-all duration-normal ease-premium focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40",
        isActive
          ? "border-primary shadow-card ring-4 ring-ring/35"
          : "border-border hover:border-primary/25 hover:shadow-card",
      )}
    >
      <div className="relative overflow-hidden bg-hero-gradient p-5">
        <div
          aria-hidden="true"
          className={cn("absolute -right-10 -top-12 h-28 w-28 rounded-full blur-3xl", palette.glowClassName)}
        />
        <div className="relative flex items-start justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary shadow-xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {island.code}
          </div>
          <div
            className={cn(
              "rounded-2xl p-3 text-primary-foreground shadow-card transition-transform duration-normal ease-premium group-hover:scale-105",
              palette.iconClassName,
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="relative mt-10 space-y-2">
          {isActive && (
            <span className="inline-flex rounded-full bg-primary px-3 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary-foreground">
              Đang chọn
            </span>
          )}
          <h3 className="text-h3 font-bold tracking-title text-foreground">
            {island.name}
          </h3>
          <p className="text-body-sm font-bold text-muted-foreground">
            {island.theme}
          </p>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div className="space-y-2">
          <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
            Câu chuyện đảo
          </p>
          <p className="line-clamp-3 text-body-sm leading-relaxed text-muted-foreground">
            {island.description ||
              "Một hòn đảo chủ đề trong Tinh Hoa Map, nơi học giả gặp nhau qua cùng tần số và nguồn năng lượng."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Metric label="Học giả" value={scholarCount} />
          <Metric label="Ghim" value={pinCount} />
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3 text-body-sm text-muted-foreground">
          <div>
            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
              Tín hiệu
            </p>
            <p className="mt-1 font-bold text-foreground">
              {isActive ? "Đang lọc bản đồ" : "Nhấn để khám phá"}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-secondary-soft px-3 py-1.5 text-caption font-bold text-primary">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Cộng đồng
          </div>
        </div>
      </div>
    </m.button>
  );
}

export const IslandComponent = memo(IslandComponentBase);

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-h3 font-bold tracking-title text-primary">
        {value}
      </p>
    </div>
  );
}
