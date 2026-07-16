"use client";

import { Clock3, Compass, Crown, MapPin, Sparkles, Star } from "lucide-react";
import type { ReactNode } from "react";
import { AppImage } from "@/shared/components/AppImage";
import type { MapPin as MapPinModel } from "@/types/app";
import { cn } from "@/lib/utils";

interface PinComponentProps {
  pin: MapPinModel;
  isActive?: boolean;
  onSelect?: (pin: MapPinModel) => void;
}

function toPercentLabel(value: number | string) {
  const numeric = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(numeric)) {
    return String(value);
  }
  return `${numeric.toFixed(0)}%`;
}

function formatTimestamp(value: string | null) {
  if (!value) {
    return "Chưa cập nhật";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function PinComponent({
  pin,
  isActive = false,
  onSelect,
}: PinComponentProps) {
  const displayName = pin.scholarDisplayName || pin.scholarName;
  const isVerified = pin.verification.verified;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(pin)}
      aria-pressed={isActive}
      aria-label={`Xem ghim của ${displayName}`}
      className={cn(
        "group w-full overflow-hidden rounded-4xl border bg-card text-left shadow-xs transition-all duration-normal ease-premium focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35",
        isActive
          ? "border-border shadow-card ring-2 ring-primary/15"
          : "border-border hover:-translate-y-1 hover:border-primary/25 hover:shadow-card",
      )}
    >
      <div className="relative overflow-hidden border-b border-border bg-background p-5">
        <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-secondary-soft/70 blur-3xl" aria-hidden="true" />
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative shrink-0">
              <AppImage
                src={pin.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                alt={displayName}
                width={56}
                height={56}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-xl object-cover shadow-card ring-4 ring-card"
              />
              {isVerified && (
                <div className="absolute -bottom-1 -right-1 rounded-full border-2 border-card bg-primary p-1 text-primary-foreground shadow-sm">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-body-lg font-bold tracking-title text-foreground">
                  {displayName}
                </h3>
                {pin.ownedByCurrentUser && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary-foreground">
                    <Crown className="h-3 w-3" aria-hidden="true" />
                    Của bạn
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-1 text-body-sm font-semibold text-muted-foreground">
                {pin.headline || "Ghim học giả trên Tinh Hoa Map"}
              </p>
            </div>
          </div>

          <div className={cn(
            "shrink-0 rounded-2xl px-3 py-1.5 text-caption font-bold uppercase tracking-eyebrow",
            isVerified ? "bg-primary-soft text-primary" : "bg-secondary-soft text-primary",
          )}>
            {isVerified ? "Đã xác minh" : "Đang hiển thị"}
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3">
          <MetaCard label="Tỉnh/Thành" icon={<MapPin className="h-4 w-4" aria-hidden="true" />} value={pin.provinceName} />
          <MetaCard label="Đảo" icon={<Sparkles className="h-4 w-4" aria-hidden="true" />} value={pin.islandName} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Vị trí X" value={toPercentLabel(pin.positionX)} />
          <StatCard label="Vị trí Y" value={toPercentLabel(pin.positionY)} />
        </div>

        <div className="rounded-2xl border border-border bg-background px-4 py-3 text-body-sm text-muted-foreground">
          <div className="flex items-start gap-3">
            <Compass className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                Ghi chú
              </p>
              <p className="mt-1 leading-relaxed">
                {pin.note || "Chưa có ghi chú vị trí cho ghim học giả này."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-body-sm text-muted-foreground">
          <div>
            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
              Khóa
            </p>
            <p className="mt-1 font-bold text-foreground">{pin.cycleName}</p>
          </div>
          <div className="text-right">
            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
              Cập nhật
            </p>
            <div className="mt-1 inline-flex items-center gap-1.5 font-bold text-muted-foreground">
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatTimestamp(pin.updatedAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

function MetaCard({
  label,
  icon,
  value,
}: {
  label: string;
  icon: ReactNode;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
        {label}
      </p>
      <div className="mt-2 flex items-center gap-2 text-body-sm font-bold text-foreground">
        <span className="text-primary">{icon}</span>
        <span>{value}</span>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-h3 font-bold tracking-title text-foreground">
        {value}
      </p>
    </div>
  );
}
