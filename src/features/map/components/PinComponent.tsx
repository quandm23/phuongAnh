"use client";

import { Clock3, Compass, Crown, MapPin, Sparkles, Star } from "lucide-react";
import { AppImage } from "@/shared/components/AppImage";
import type { MapPin as MapPinModel } from "@/types/app";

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
      className={`group w-full overflow-hidden rounded-[28px] border bg-white text-left shadow-sm transition-all duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 ${
        isActive
          ? "border-transparent shadow-xl ring-2 ring-[#014D2D]/12"
          : "border-gray-100 hover:-translate-y-1 hover:border-transparent hover:shadow-lg"
      }`}
    >
      <div className={`relative p-5 ${isVerified ? "bg-[linear-gradient(135deg,#fff8df_0%,#fff1bb_100%)]" : "bg-[linear-gradient(135deg,#effcf6_0%,#dff8eb_100%)]"}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.55),transparent_40%)]" />
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <AppImage
                src={pin.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                alt={displayName}
                width={56}
                height={56}
                referrerPolicy="no-referrer"
                className={`h-14 w-14 rounded-[18px] object-cover shadow-md ${
                  isVerified
                    ? "ring-4 ring-amber-300/70 ring-offset-2"
                    : "ring-4 ring-emerald-300/60 ring-offset-2"
                }`}
              />
              {isVerified && (
                <div className="absolute -bottom-1 -right-1 rounded-full border-2 border-white bg-amber-400 p-1 text-white shadow-sm">
                  <Star className="h-3 w-3 fill-white text-white" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-lg font-extrabold tracking-tight text-gray-900">
                  {displayName}
                </h3>
                {pin.ownedByCurrentUser && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#014D2D] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                    <Crown className="h-3 w-3" />
                    Của bạn
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-1 text-sm font-medium text-gray-600">
                {pin.headline || "Ghim học giả trên Tinh Hoa Map"}
              </p>
            </div>
          </div>

          <div className={`rounded-2xl px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] ${isVerified ? "bg-white/70 text-amber-700" : "bg-white/70 text-emerald-700"}`}>
            {isVerified ? "Đã xác minh" : "Đang hiển thị"}
          </div>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Tỉnh/Thành
            </p>
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <MapPin className="h-4 w-4 text-emerald-600" />
              <span>{pin.provinceName}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Đảo
            </p>
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>{pin.islandName}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Vị trí X
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
              {toPercentLabel(pin.positionX)}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Vị trí Y
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
              {toPercentLabel(pin.positionY)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 px-4 py-3 text-sm text-gray-600">
          <div className="flex items-start gap-3">
            <Compass className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#014D2D]" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                Ghi chú
              </p>
              <p className="mt-1 leading-relaxed text-gray-700">
                {pin.note || "Chưa có ghi chú vị trí cho ghim học giả này."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-gray-100 px-4 py-3 text-sm text-gray-600">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Khóa
            </p>
            <p className="mt-1 font-semibold text-gray-800">{pin.cycleName}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Cập nhật
            </p>
            <div className="mt-1 inline-flex items-center gap-1.5 font-semibold text-gray-700">
              <Clock3 className="h-3.5 w-3.5 text-gray-400" />
              <span>{formatTimestamp(pin.updatedAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
