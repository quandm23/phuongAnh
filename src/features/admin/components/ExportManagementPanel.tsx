"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Download, FileImage, FileText, QrCode, Search, Share2, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ExportDialog } from "@/features/export/components/ExportDialog";
import { useDownloadExportFile, useExportYearbook } from "@/features/export/hooks/useExportQueries";
import { AppImage } from "@/shared/components/AppImage";
import type { MapPin, Scholar } from "@/types/app";

interface ExportManagementPanelProps {
  scholars: Scholar[];
  pins?: Array<MapPin & { moderationStatus?: string; rejectionReason?: string | null }>;
}

type ExportFilter = "PUBLISHED" | "ALL" | "BLOCKED";

const revealTransition = {
  duration: 0.45,
  ease: [0.22, 1, 0.36, 1],
} as const;

function isPublished(pin: MapPin & { moderationStatus?: string }) {
  return pin.moderationStatus === "APPROVED";
}

function getExportStatusLabel(pin: MapPin & { moderationStatus?: string }) {
  if (isPublished(pin)) {
    return "Đã duyệt";
  }

  return pin.moderationStatus === "REJECTED" ? "Bị từ chối" : "Bị chặn";
}

export function ExportManagementPanel({ scholars, pins = [] }: ExportManagementPanelProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ExportFilter>("PUBLISHED");
  const [selectedPinId, setSelectedPinId] = useState<string | null>(pins[0]?.id ?? null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const exportYearbookMutation = useExportYearbook();
  const downloadMutation = useDownloadExportFile();

  const filteredPins = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return pins
      .filter((pin) => {
        const matchesQuery =
          !normalizedQuery ||
          pin.scholarName.toLowerCase().includes(normalizedQuery) ||
          pin.scholarDisplayName.toLowerCase().includes(normalizedQuery) ||
          pin.provinceName.toLowerCase().includes(normalizedQuery) ||
          pin.islandName.toLowerCase().includes(normalizedQuery) ||
          pin.cycleName.toLowerCase().includes(normalizedQuery);
        const matchesFilter =
          filter === "ALL" ||
          (filter === "PUBLISHED" && isPublished(pin)) ||
          (filter === "BLOCKED" && !isPublished(pin));

        return matchesQuery && matchesFilter;
      })
      .sort((left, right) => {
        const leftWeight = isPublished(left) ? 0 : 1;
        const rightWeight = isPublished(right) ? 0 : 1;
        return leftWeight !== rightWeight
          ? leftWeight - rightWeight
          : left.scholarName.localeCompare(right.scholarName);
      });
  }, [filter, pins, query]);

  const selectedPin =
    filteredPins.find((pin) => pin.id === selectedPinId) ?? filteredPins[0] ?? null;
  const publishedCount = pins.filter(isPublished).length;
  const blockedCount = pins.length - publishedCount;
  const yearbookCycleId = selectedPin?.cycleId ?? pins[0]?.cycleId ?? null;

  const handleYearbookExport = async (format: "PDF" | "FLIPBOOK") => {
    if (!yearbookCycleId) {
      toast.error("Chưa có khóa để xuất Bản Sách Nhớ.");
      return;
    }

    try {
      const result = await exportYearbookMutation.mutateAsync({
        cycleId: yearbookCycleId,
        format,
        verifiedOnly: false,
      });
      await downloadMutation.mutateAsync({
        downloadUrl: result.downloadUrl,
        fileName: result.fileName,
      });
      toast.success(`Đã tạo Bản Sách Nhớ ${format}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xuất Bản Sách Nhớ.");
    }
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[32px] border border-emerald-100 bg-[linear-gradient(135deg,#fbf8ef_0%,#f4fbf6_48%,#ffffff_100%)] p-6 shadow-sm md:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[11px] font-black uppercase tracking-[0.24em] text-emerald-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Không gian xuất bản chính thức
            </span>
            <div>
              <h3 className="text-2xl font-black tracking-tight text-slate-950 md:text-3xl">
                Xuất pin đã duyệt thành PNG, PDF, QR và liên kết chia sẻ công khai
              </h3>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 md:text-base">
                Tất cả tệp xuất được render bởi hệ thống. Chỉ ghim đã duyệt và không chứa nội dung ẩn mới được xuất, giúp đội vận hành chia sẻ an toàn hơn sau sự kiện.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <MetricCard label="Ghim có thể xuất" value={publishedCount} tone="primary" />
              <MetricCard label="Bị chặn bởi quy tắc" value={blockedCount} tone="warning" />
              <MetricCard label="Hồ sơ đang tải" value={scholars.length} tone="neutral" />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                disabled={!yearbookCycleId || exportYearbookMutation.isPending || downloadMutation.isPending}
                onClick={() => handleYearbookExport("PDF")}
                className="rounded-2xl"
              >
                <FileText className="mr-2 h-4 w-4" />
                Xuất Bản Sách Nhớ PDF
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!yearbookCycleId || exportYearbookMutation.isPending || downloadMutation.isPending}
                onClick={() => handleYearbookExport("FLIPBOOK")}
                className="rounded-2xl"
              >
                <FileText className="mr-2 h-4 w-4" />
                Xuất Flipbook
              </Button>
            </div>
          </div>

          <div className="rounded-[28px] border border-white/90 bg-white/85 p-5 shadow-sm">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Quy trình</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { icon: FileImage, label: "PNG", helper: "Ảnh 2400x1350" },
                { icon: FileText, label: "PDF", helper: "Trang A4" },
                { icon: QrCode, label: "QR", helper: "Mã QR thật" },
                { icon: Share2, label: "Chia sẻ", helper: "URL công khai có chữ ký" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-slate-100 bg-[#FAF9F6] p-4">
                    <Icon className="h-5 w-5 text-emerald-700" />
                    <p className="mt-4 text-sm font-black text-slate-950">{item.label}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.helper}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-12">
        <aside className="space-y-4 xl:col-span-4">
          <div className="rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Nguồn pin</p>
                <h4 className="mt-2 text-xl font-black text-slate-950">Chọn pin để xuất</h4>
              </div>
              <ShieldCheck className="h-6 w-6 text-emerald-700" />
            </div>

            <label className="relative mt-5 block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm học giả, tỉnh/thành, đảo..."
                className="w-full rounded-2xl border border-slate-200 bg-[#FAF9F6] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-100"
              />
            </label>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value as ExportFilter)}
              className="mt-3 w-full rounded-2xl border border-slate-200 bg-[#FAF9F6] px-4 py-3 text-sm outline-none transition focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-100"
            >
              <option value="PUBLISHED">Chỉ pin đã duyệt</option>
              <option value="ALL">Tất cả pin</option>
              <option value="BLOCKED">Ghim chưa đủ điều kiện</option>
            </select>

            <div className="mt-5 max-h-[620px] space-y-3 overflow-y-auto pr-1">
              {filteredPins.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
                  <p className="text-sm font-bold text-slate-700">Không có pin phù hợp bộ lọc.</p>
                  <p className="mt-2 text-xs text-slate-500">Hãy duyệt pin hoặc mở rộng bộ lọc.</p>
                </div>
              ) : (
                filteredPins.map((pin) => {
                  const active = selectedPin?.id === pin.id;
                  const published = isPublished(pin);

                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setSelectedPinId(pin.id)}
                      className={`w-full rounded-[24px] border p-4 text-left transition ${
                        active
                          ? "border-emerald-200 bg-emerald-50 shadow-sm"
                          : "border-slate-100 bg-[#FAF9F6] hover:border-slate-200 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-black text-slate-950">
                            {pin.scholarDisplayName || pin.scholarName}
                          </p>
                          <p className="mt-1 truncate text-xs text-slate-500">
                            {pin.provinceName} • {pin.islandName}
                          </p>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] ${
                            published
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-amber-200 bg-amber-50 text-amber-700"
                          }`}
                        >
                          {getExportStatusLabel(pin)}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        <div className="xl:col-span-8">
          {selectedPin ? (
            <motion.div
              key={selectedPin.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={revealTransition}
              className="overflow-hidden rounded-[32px] border border-slate-100 bg-white shadow-sm"
            >
              <div className="bg-[linear-gradient(135deg,#fffdf9_0%,#ffffff_42%,#f5fbf7_100%)] p-6 md:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-4">
                    <AppImage
                      src={selectedPin.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                      alt={selectedPin.scholarDisplayName || selectedPin.scholarName}
                      width={96}
                      height={96}
                      className="h-24 w-24 rounded-[28px] object-cover ring-4 ring-emerald-100"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.22em] text-emerald-700">
                        Bản xem trước
                      </p>
                      <h4 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
                        {selectedPin.scholarDisplayName || selectedPin.scholarName}
                      </h4>
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                        {selectedPin.note}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    onClick={() => setDialogOpen(true)}
                    className="h-12 rounded-2xl px-6"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Mở hộp xuất
                  </Button>
                </div>

                <div className="mt-8 grid gap-3 md:grid-cols-3">
                  <InfoTile label="Tỉnh/Thành" value={selectedPin.provinceName} />
                  <InfoTile label="Đảo" value={selectedPin.islandName} />
                  <InfoTile label="Khóa" value={selectedPin.cycleName} />
                </div>

                {!isPublished(selectedPin) && (
                  <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-semibold text-amber-800">
                    Ghim này sẽ bị hệ thống chặn xuất cho đến khi được duyệt.
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="rounded-[32px] border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm">
              <p className="text-xl font-black text-slate-950">Chưa có pin để xuất</p>
              <p className="mt-3 text-sm text-slate-500">
                Khi pin được duyệt, chúng sẽ xuất hiện tại đây để tạo PNG, PDF, QR và liên kết chia sẻ.
              </p>
            </div>
          )}
        </div>
      </section>

      <ExportDialog pin={selectedPin} open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}

function MetricCard({ label, value, tone }: { label: string; value: number; tone: "primary" | "warning" | "neutral" }) {
  const className =
    tone === "primary"
      ? "bg-[#014D2D] text-white"
      : tone === "warning"
        ? "bg-amber-50 text-amber-950"
        : "bg-white text-slate-950";

  return (
    <div className={`rounded-[24px] border border-white/90 p-4 shadow-sm ${className}`}>
      <p className="text-[11px] font-black uppercase tracking-[0.22em] opacity-70">{label}</p>
      <p className="mt-3 text-3xl font-black tracking-tight">{value}</p>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-slate-100 bg-white/90 p-4">
      <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="mt-2 text-base font-black text-slate-950">{value}</p>
    </div>
  );
}
