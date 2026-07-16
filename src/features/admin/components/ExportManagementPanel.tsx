"use client";

import { memo, useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { m } from "motion/react";
import { Download, FileImage, FileText, QrCode, Search, Share2, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import {
  AdminActionButton,
  AdminCard,
  AdminDetailField,
  AdminSoftBadge,
  AdminStatCard,
  AdminStatGrid,
  AdminStatusBadge,
} from "@/features/admin/components/AdminDesignSystem";
import { useDownloadExportFile, useExportYearbook } from "@/features/export/hooks/useExportQueries";
import { AppImage } from "@/shared/components/AppImage";
import { slidePreset } from "@/lib/motion";
import {
  AdminTableEmpty,
  AdminTableFilter,
  AdminTableList,
  AdminTableRow,
  AdminTableToolbar,
} from "@/shared/components/AdminTableSystem";
import type { MapPin, Scholar } from "@/types/app";

interface ExportManagementPanelProps {
  scholars: Scholar[];
  pins?: Array<MapPin & { moderationStatus?: string; rejectionReason?: string | null }>;
}

type ExportFilter = "PUBLISHED" | "ALL" | "BLOCKED";

const ExportDialog = dynamic(
  () => import("@/features/export/components/ExportDialog").then((mod) => mod.ExportDialog),
  {
    loading: () => null,
  },
);

function isPublished(pin: MapPin & { moderationStatus?: string }) {
  return pin.moderationStatus === "APPROVED";
}

function getExportStatusLabel(pin: MapPin & { moderationStatus?: string }) {
  if (isPublished(pin)) {
    return "Đã duyệt";
  }

  return pin.moderationStatus === "REJECTED" ? "Bị từ chối" : "Bị chặn";
}

function ExportManagementPanelBase({ scholars, pins = [] }: ExportManagementPanelProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ExportFilter>("PUBLISHED");
  const [selectedPinId, setSelectedPinId] = useState<string | null>(pins[0]?.id ?? null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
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

  const selectedPin = useMemo(
    () => filteredPins.find((pin) => pin.id === selectedPinId) ?? filteredPins[0] ?? null,
    [filteredPins, selectedPinId],
  );
  const cycleOptions = useMemo(() => {
    const map = new Map<string, string>();
    pins.forEach((pin) => {
      if (pin.cycleId) {
        map.set(pin.cycleId, pin.cycleName);
      }
    });
    return Array.from(map, ([id, name]) => ({ id, name }));
  }, [pins]);
  const publishedCount = useMemo(() => pins.filter(isPublished).length, [pins]);
  const blockedCount = pins.length - publishedCount;
  const yearbookCycleId = selectedCycleId ?? selectedPin?.cycleId ?? cycleOptions[0]?.id ?? null;
  const workflowSteps = useMemo(
    () => [
      { icon: FileImage, label: "PNG", helper: "Ảnh 2400x1350" },
      { icon: FileText, label: "PDF", helper: "Trang A4" },
      { icon: QrCode, label: "QR", helper: "Mã QR thật" },
      { icon: Share2, label: "Chia sẻ", helper: "URL công khai có chữ ký" },
    ],
    [],
  );

  const handleYearbookExport = useCallback(async (format: "PDF" | "FLIPBOOK") => {
    if (!yearbookCycleId) {
      toast.error("Chưa có khóa để xuất Bản Sách Nhớ.");
      return;
    }

    try {
      const result = await exportYearbookMutation.mutateAsync({
        cycleId: yearbookCycleId,
        format,
        verifiedOnly,
      });
      await downloadMutation.mutateAsync({
        downloadUrl: result.downloadUrl,
        fileName: result.fileName,
      });
      toast.success(`Đã tạo Bản Sắc Nhớ ${format}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xuất Bản Sách Nhớ.");
    }
  }, [downloadMutation, exportYearbookMutation, verifiedOnly, yearbookCycleId]);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-4xl border border-border bg-card p-6 shadow-card md:p-6">
        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-4 py-2 text-caption font-bold uppercase tracking-eyebrow text-primary shadow-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Không gian xuất bản
            </span>
            <div>
              <h3 className="text-h3 font-bold tracking-title text-foreground md:text-h2">
                Xuất PNG, PDF, QR và link chia sẻ.
              </h3>
              <p className="mt-3 max-w-3xl text-body-sm leading-relaxed text-muted-foreground md:text-body">
                Tất cả tệp xuất được render bởi hệ thống. Chỉ ghim đã duyệt và không chứa nội dung ẩn mới được xuất, giúp đội vận hành chia sẻ an toàn hơn sau sự kiện.
              </p>
            </div>

            <AdminStatGrid className="sm:grid-cols-3 xl:grid-cols-3">
              <AdminStatCard label="Ghim có thể xuất" value={publishedCount} tone="primary" />
              <AdminStatCard label="Bị chặn bởi quy tắc" value={blockedCount} tone="warning" />
              <AdminStatCard label="Hồ sơ đang tải" value={scholars.length} />
            </AdminStatGrid>

            <div className="grid gap-3 rounded-3xl border border-border bg-background p-4 shadow-sm md:grid-cols-[1fr_auto] md:items-end">
              <div className="space-y-2">
                <Label htmlFor="export-cycle-selector">Khóa xuất bản</Label>
                <NativeSelect
                  id="export-cycle-selector"
                  value={yearbookCycleId ?? ""}
                  onChange={(event) => setSelectedCycleId(event.target.value || null)}
                  className="h-12 rounded-2xl border-border bg-card"
                >
                  {cycleOptions.length === 0 ? (
                    <option value="">Chưa có khóa khả dụng</option>
                  ) : (
                    cycleOptions.map((cycle) => (
                      <option key={cycle.id} value={cycle.id}>{cycle.name}</option>
                    ))
                  )}
                </NativeSelect>
                <p className="text-caption leading-relaxed text-muted-foreground">
                  Chọn từ khóa có trong dữ liệu pin hiện tại để tránh xuất nhầm tập hồ sơ.
                </p>
              </div>
              <div className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
                <div>
                  <Label htmlFor="export-verified-only" className="font-semibold">Chỉ hồ sơ xác minh</Label>
                  <p className="mt-1 text-caption text-muted-foreground">Áp dụng cho API xuất Bản Sách Nhớ.</p>
                </div>
                <Switch
                  id="export-verified-only"
                  checked={verifiedOnly}
                  onCheckedChange={setVerifiedOnly}
                  aria-label="Chỉ xuất hồ sơ đã xác minh"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <AdminActionButton
                type="button"
                disabled={!yearbookCycleId || exportYearbookMutation.isPending || downloadMutation.isPending}
                onClick={() => handleYearbookExport("PDF")}
                className="h-12 px-5 shadow-card"
              >
                <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
                Xuất Bản Sách Nhớ PDF
              </AdminActionButton>
              <AdminActionButton
                type="button"
                variant="outline"
                disabled={!yearbookCycleId || exportYearbookMutation.isPending || downloadMutation.isPending}
                onClick={() => handleYearbookExport("FLIPBOOK")}
                className="h-12 px-5"
              >
                <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
                Xuất Flipbook
              </AdminActionButton>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
            <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">Quy trình nhanh</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {workflowSteps.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-border bg-card p-4 transition hover:border-primary/20 hover:bg-primary-soft/35">
                    <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    <p className="mt-4 text-body-sm font-bold text-foreground">{item.label}</p>
                    <AdminSoftBadge className="mt-2">{item.helper}</AdminSoftBadge>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-12">
        <aside className="space-y-4 xl:col-span-4">
          <AdminCard>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground/70">Nguồn pin</p>
                <h4 className="mt-2 text-h4 font-bold text-foreground">Chọn pin để xuất</h4>
              </div>
              <ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" />
            </div>

            <AdminTableToolbar title="Lọc nguồn xuất" className="mt-5">
              <AdminTableFilter label="Tìm kiếm" className="lg:col-span-3">
                <label className="relative block">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Tìm học giả, tỉnh/thành, đảo..."
                    className="h-12 rounded-2xl border-border bg-primary-soft/35 pl-11 focus-visible:bg-card"
                  />
                </label>
              </AdminTableFilter>

              <AdminTableFilter label="Điều kiện xuất" className="lg:col-span-2">
                <NativeSelect
                  value={filter}
                  onChange={(event) => setFilter(event.target.value as ExportFilter)}
                  className="h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card"
                >
                  <option value="PUBLISHED">Chỉ pin đã duyệt</option>
                  <option value="ALL">Tất cả pin</option>
                  <option value="BLOCKED">Ghim chưa đủ điều kiện</option>
                </NativeSelect>
              </AdminTableFilter>
            </AdminTableToolbar>

            <div className="mt-5 max-h-[620px] space-y-3 overflow-y-auto pr-1">
              {filteredPins.length === 0 ? (
                <AdminTableEmpty
                  title="Không có pin phù hợp"
                  description="Hãy duyệt pin hoặc mở rộng bộ lọc."
                />
              ) : (
                <AdminTableList>
                  {filteredPins.map((pin) => {
                    const active = selectedPin?.id === pin.id;
                    const published = isPublished(pin);

                    return (
                      <AdminTableRow key={pin.id} selected={active} onClick={() => setSelectedPinId(pin.id)}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-body-sm font-bold text-foreground">
                              {pin.scholarDisplayName || pin.scholarName}
                            </p>
                            <p className="mt-1 truncate text-caption text-muted-foreground">
                              {pin.provinceName} • {pin.islandName}
                            </p>
                          </div>
                          <AdminStatusBadge
                            className={
                              published
                                ? "border-border bg-primary-soft text-primary"
                                : "border-warning/25 bg-warning/10 text-warning"
                            }
                          >
                            {getExportStatusLabel(pin)}
                          </AdminStatusBadge>
                        </div>
                      </AdminTableRow>
                    );
                  })}
                </AdminTableList>
              )}
            </div>
          </AdminCard>
        </aside>

        <div className="xl:col-span-8">
          {selectedPin ? (
            <m.div
              key={selectedPin.id}
              {...slidePreset}
              className="overflow-hidden rounded-4xl border border-border bg-card shadow-card"
            >
              <div className="bg-panel-gradient p-6 md:p-6">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-4">
                    <AppImage
                      src={selectedPin.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                      alt={selectedPin.scholarDisplayName || selectedPin.scholarName}
                      width={96}
                      height={96}
                      className="h-24 w-24 rounded-3xl object-cover ring-4 ring-ring/30"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">
                        Bản xem trước
                      </p>
                      <h4 className="mt-2 text-h2 font-bold tracking-title text-foreground">
                        {selectedPin.scholarDisplayName || selectedPin.scholarName}
                      </h4>
                      <p className="mt-2 max-w-2xl text-body-sm leading-relaxed text-muted-foreground">
                        {selectedPin.note}
                      </p>
                    </div>
                  </div>

                  <AdminActionButton
                    type="button"
                    onClick={() => setDialogOpen(true)}
                    className="h-14 px-6 text-body shadow-card"
                  >
                    <Download className="mr-2 h-5 w-5" aria-hidden="true" />
                    Mở hộp xuất
                  </AdminActionButton>
                </div>

                <div className="mt-8 grid gap-3 md:grid-cols-3">
                  <AdminDetailField label="Tỉnh/Thành" value={selectedPin.provinceName} />
                  <AdminDetailField label="Đảo" value={selectedPin.islandName} />
                  <AdminDetailField label="Khóa" value={selectedPin.cycleName} />
                </div>

                {!isPublished(selectedPin) && (
                  <div className="mt-6 rounded-2xl border border-warning/25 bg-warning/10 px-5 py-4 text-body-sm font-semibold text-warning">
                    Ghim này sẽ bị hệ thống chặn xuất cho đến khi được duyệt.
                  </div>
                )}
              </div>
            </m.div>
          ) : (
            <div className="rounded-4xl border border-dashed border-border bg-card p-12 text-center shadow-sm">
              <p className="text-h4 font-bold text-foreground">Chưa có pin để xuất</p>
              <p className="mt-3 text-body-sm text-muted-foreground">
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

export const ExportManagementPanel = memo(ExportManagementPanelBase);
