"use client";

import { motion, AnimatePresence } from "motion/react";
import {
  Compass,
  GraduationCap,
  Heart,
  MapPin,
  QrCode,
  Share2,
  Star,
  X,
} from "lucide-react";
import { AppImage } from "@/shared/components/AppImage";
import type { Scholar } from "@/types/app";

interface ScholarPopupProps {
  open: boolean;
  scholar: Scholar | null;
  copied?: boolean;
  onClose: () => void;
  onShare?: (scholar: Scholar) => void;
  onShowQr?: (scholar: Scholar) => void;
}

export function ScholarPopup({
  open,
  scholar,
  copied = false,
  onClose,
  onShare,
  onShowQr,
}: ScholarPopupProps) {
  return (
    <AnimatePresence>
      {open && scholar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.22 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-[32px] border border-white/10 bg-white shadow-2xl"
          >
            <div
              className={`h-2 ${
                scholar.badge
                  ? "bg-gradient-to-r from-amber-400 to-amber-500"
                  : "bg-gradient-to-r from-emerald-500 to-teal-600"
              }`}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hồ sơ học giả"
              title="Đóng hồ sơ học giả"
              className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="bg-[linear-gradient(135deg,#fbf8ef_0%,#f5fbf7_55%,#ffffff_100%)] px-6 py-6 md:px-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <AppImage
                      src={scholar.avatar}
                      alt={scholar.name}
                      width={96}
                      height={96}
                      referrerPolicy="no-referrer"
                      className={`h-24 w-24 rounded-[26px] object-cover shadow-md ${
                        scholar.badge
                          ? "ring-4 ring-amber-400 ring-offset-2"
                          : "ring-4 ring-emerald-500/20 ring-offset-2"
                      }`}
                    />
                    {scholar.badge && (
                      <div className="absolute -bottom-1 -right-1 rounded-full border-2 border-white bg-amber-400 p-1.5 text-white shadow-md">
                        <Star className="h-4 w-4 fill-white text-white" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
                        {scholar.name}
                      </h3>
                      {scholar.badge && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700">
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          Học giả đã xác minh
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-gray-600">
                      {scholar.school}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                        <MapPin className="h-3.5 w-3.5" />
                        {scholar.province}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <GraduationCap className="h-3.5 w-3.5" />
                        {scholar.desiredMajor}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-[24px] border border-white/80 bg-white/90 p-4 shadow-sm md:min-w-[210px]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gray-400">
                    Tóm tắt học giả
                  </p>
                  <p className="mt-3 text-sm font-semibold text-gray-900">
                    {scholar.interestField}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    Mã hồ sơ: {scholar.id}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6 px-6 py-6 md:px-8">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                      <Heart className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Lĩnh vực quan tâm
                      </p>
                      <p className="mt-2 text-sm font-semibold leading-relaxed text-gray-800">
                        {scholar.interestField}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Ngành học mong muốn
                      </p>
                      <p className="mt-2 text-sm font-semibold leading-relaxed text-gray-800">
                        {scholar.desiredMajor}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[24px] border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-slate-700">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Giới thiệu
                    </p>
                    <p className="mt-2 text-sm italic leading-relaxed text-gray-600">
                      &quot;{scholar.intro}&quot;
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[24px] border border-gray-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                  Định hướng phát triển
                </p>
                <p className="mt-3 text-sm font-medium leading-relaxed text-gray-700">
                  {scholar.direction}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => onShare?.(scholar)}
                  className="flex-1 rounded-2xl bg-[#014D2D]/10 px-4 py-3 text-sm font-bold text-[#014D2D] transition-colors hover:bg-[#014D2D]/15 disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={!onShare}
                >
                  <span className="flex items-center justify-center gap-2">
                    <Share2 className="h-4 w-4" />
                    {copied ? "Đã sao chép liên kết" : "Chia sẻ hồ sơ"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onShowQr?.(scholar)}
                  className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={!onShowQr}
                >
                  <span className="flex items-center justify-center gap-2">
                    <QrCode className="h-4 w-4" />
                    Hiện QR
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
