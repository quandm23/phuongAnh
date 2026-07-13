"use client";

import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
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

function getIslandIcon(iconKey: string) {
  return iconRegistry[iconKey.toLowerCase()] ?? Orbit;
}

function buildIslandSurface(primaryColorHex: string, secondaryColorHex: string) {
  return {
    background: `linear-gradient(135deg, ${primaryColorHex} 0%, ${secondaryColorHex} 100%)`,
    boxShadow: `0 18px 48px -24px ${primaryColorHex}`,
  } satisfies CSSProperties;
}

export function IslandComponent({
  island,
  scholarCount = 0,
  pinCount = 0,
  isActive = false,
  onSelect,
}: IslandComponentProps) {
  const Icon = getIslandIcon(island.iconKey);
  const shouldReduceMotion = useReducedMotion();
  const accentStyle = buildIslandSurface(
    island.primaryColorHex,
    island.secondaryColorHex,
  );

  return (
    <motion.button
      type="button"
      aria-pressed={isActive}
      aria-label={`Chọn ${island.name}`}
      onClick={() => onSelect?.(island)}
      whileHover={shouldReduceMotion ? undefined : { y: -8, scale: 1.015 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={`group w-full overflow-hidden rounded-[28px] border bg-white text-left shadow-sm transition-all duration-300 ${
        isActive
          ? "border-[#014D2D]/30 shadow-xl ring-4 ring-[#014D2D]/15"
          : "border-gray-100 hover:-translate-y-1 hover:border-transparent hover:shadow-lg"
      } focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/70`}
    >
      <div className="relative p-5 text-white" style={accentStyle}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.28),transparent_42%)]" />
        <div className="relative flex items-start justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/16 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            {island.code}
          </div>
          <div className="rounded-2xl bg-white/16 p-3 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div className="relative mt-8 space-y-2">
          {isActive && (
            <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] backdrop-blur-sm">
              Đang chọn
            </span>
          )}
          <h3 className="text-2xl font-extrabold tracking-tight">
            {island.name}
          </h3>
          <p className="text-sm font-semibold text-white/90">{island.theme}</p>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
            Câu chuyện đảo
          </p>
          <p className="line-clamp-3 text-sm leading-relaxed text-gray-600">
            {island.description ||
              "Một hòn đảo chủ đề trong Tinh Hoa Map, nơi học giả gặp nhau qua cùng tần số và nguồn năng lượng."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Học giả
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
              {scholarCount}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Ghim
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
              {pinCount}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-gray-100 px-4 py-3 text-sm text-gray-600">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Slug
            </p>
            <p className="mt-1 font-semibold text-gray-800">{island.slug}</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <Users className="h-3.5 w-3.5" />
            Vùng cộng đồng
          </div>
        </div>
      </div>
    </motion.button>
  );
}
