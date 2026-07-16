"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  Circle,
  Clock3,
  Flag,
  Layers3,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  AdminDetailField,
  AdminSoftBadge,
  AdminStatCard,
  AdminStatGrid,
  AdminStatusBadge,
} from "@/features/admin/components/AdminDesignSystem";
import {
  AdminTableEmpty,
  AdminTableFilter,
  AdminTableHeader,
  AdminTableList,
  AdminTableRow,
  AdminTableToolbar,
} from "@/shared/components/AdminTableSystem";
import type { MapCycle } from "@/types/app";

type CycleLifecycleStatus = "DRAFT" | "ACTIVE" | "CLOSED" | "ARCHIVED";
type CycleFilterStatus = "ALL" | CycleLifecycleStatus;

type ManagedCycle = MapCycle & {
  summary: string;
  visibility: "PUBLIC" | "PRIVATE";
  registrationOpen: boolean;
  mapReady: boolean;
};

interface CycleManagementPanelProps {
  cycles?: MapCycle[];
  onAdvanceCycle?: (cycle: MapCycle, nextStatus: CycleLifecycleStatus) => void;
  actionPending?: boolean;
}

function normalizeStatus(status: string): CycleLifecycleStatus {
  const normalized = status.trim().toUpperCase();

  if (
    normalized === "DRAFT" ||
    normalized === "ACTIVE" ||
    normalized === "CLOSED" ||
    normalized === "ARCHIVED"
  ) {
    return normalized;
  }

  return "DRAFT";
}

function buildManagedCycles(cycles?: MapCycle[]) {
  if (!cycles || cycles.length === 0) {
    return [];
  }

  return cycles.map((cycle, index) => {
    const status = normalizeStatus(cycle.status);
    return {
      ...cycle,
      status,
      summary:
        status === "ACTIVE"
          ? "Khóa này đang vận hành hành trình chính của học giả và cần được hiển thị trong hệ thống."
          : status === "CLOSED"
              ? "Khóa này đã đóng hoạt động mới nhưng vẫn được lưu như một lớp ký ức và uy tín cộng đồng."
              : status === "ARCHIVED"
                ? "Khóa này đã lưu trữ và không còn nằm trong luồng vận hành chính."
                : "Khóa này đang được chuẩn bị trước khi ra mắt.",
      visibility: status === "ACTIVE" || status === "CLOSED" ? "PUBLIC" : "PRIVATE",
      registrationOpen: status === "ACTIVE",
      mapReady: status === "ACTIVE" || status === "CLOSED",
      displayOrder: cycle.displayOrder || index + 1,
    } satisfies ManagedCycle;
  });
}

function getStatusTone(status: string) {
  switch (normalizeStatus(status)) {
    case "ACTIVE":
      return "border-border bg-primary-soft text-primary";
    case "CLOSED":
      return "border-warning/25 bg-warning/10 text-warning";
    case "ARCHIVED":
      return "border-border bg-muted text-muted-foreground";
    default:
      return "border-primary/20 bg-info-soft text-primary";
  }
}

function getActionLabel(status: CycleLifecycleStatus) {
  switch (status) {
    case "DRAFT":
      return "Kích hoạt khóa";
    case "ACTIVE":
      return "Đóng khóa";
    case "CLOSED":
      return "Lưu trữ khóa";
    case "ARCHIVED":
      return "Khôi phục bản nháp";
    default:
      return "Chuyển trạng thái";
  }
}

function getCycleStatusLabel(status: CycleLifecycleStatus) {
  switch (status) {
    case "DRAFT":
      return "Bản nháp";
    case "ACTIVE":
      return "Đang hoạt động";
    case "CLOSED":
      return "Đã đóng";
    case "ARCHIVED":
      return "Đã lưu trữ";
    default:
      return status;
  }
}

function getVisibilityLabel(visibility: ManagedCycle["visibility"]) {
  return visibility === "PUBLIC" ? "Công khai" : "Riêng tư";
}

function getLifecycleDescription(step: CycleLifecycleStatus) {
  switch (step) {
    case "DRAFT":
      return "Thiết lập ban đầu trước khi hiển thị cho học giả.";
    case "ACTIVE":
      return "Đang vận hành cho trải nghiệm học giả và ghim bản đồ.";
    case "CLOSED":
      return "Đã đóng hoạt động mới nhưng vẫn có giá trị lưu trữ và hiển thị.";
    case "ARCHIVED":
      return "Được giữ lại cho lịch sử cộng đồng và quản trị ít nhiễu.";
    default:
      return "";
  }
}

function getStageIndex(status: CycleLifecycleStatus) {
  switch (status) {
    case "DRAFT":
      return 0;
    case "ACTIVE":
      return 1;
    case "CLOSED":
      return 2;
    case "ARCHIVED":
      return 3;
    default:
      return 0;
  }
}

const lifecycleSteps: CycleLifecycleStatus[] = ["DRAFT", "ACTIVE", "CLOSED", "ARCHIVED"];

function getNextStatus(status: CycleLifecycleStatus): CycleLifecycleStatus {
  switch (status) {
    case "DRAFT":
      return "ACTIVE";
    case "ACTIVE":
      return "CLOSED";
    case "CLOSED":
      return "ARCHIVED";
    case "ARCHIVED":
      return "DRAFT";
    default:
      return "DRAFT";
  }
}

export function CycleManagementPanel({ cycles, onAdvanceCycle, actionPending }: CycleManagementPanelProps) {
  const managedCycles = useMemo(() => buildManagedCycles(cycles), [cycles]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<CycleFilterStatus>("ALL");
  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null);

  const filteredCycles = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return managedCycles
      .filter((cycle) => {
        const matchesQuery =
          !normalizedQuery ||
          cycle.name.toLowerCase().includes(normalizedQuery) ||
          cycle.code.toLowerCase().includes(normalizedQuery) ||
          cycle.slug.toLowerCase().includes(normalizedQuery) ||
          cycle.summary.toLowerCase().includes(normalizedQuery);
        const matchesStatus = statusFilter === "ALL" || normalizeStatus(cycle.status) === statusFilter;
        return matchesQuery && matchesStatus;
      })
      .sort((left, right) => left.displayOrder - right.displayOrder);
  }, [managedCycles, searchQuery, statusFilter]);

  const selectedCycle = useMemo(() => {
    return filteredCycles.find((cycle) => cycle.id === selectedCycleId) ?? filteredCycles[0] ?? null;
  }, [filteredCycles, selectedCycleId]);

  const activeCycleCount = managedCycles.filter((cycle) => normalizeStatus(cycle.status) === "ACTIVE").length;
  const upcomingCycleCount = managedCycles.filter((cycle) => normalizeStatus(cycle.status) === "DRAFT").length;
  const publicCycleCount = managedCycles.filter((cycle) => cycle.visibility === "PUBLIC").length;

  const handleAdvanceCycle = () => {
    if (!selectedCycle || actionPending) {
      return;
    }
    const status = normalizeStatus(selectedCycle.status);
    onAdvanceCycle?.(selectedCycle, getNextStatus(status));
  };

  return (
    <div className="space-y-6">
      <AdminTableHeader
        eyebrow="Quản lý khóa"
        title="Quản lý các khóa hành trình học giả"
        description="Điều phối khóa đang hoạt động, khóa đang chuẩn bị và mức sẵn sàng của từng khóa trên bản đồ."
        meta={`${filteredCycles.length} / ${managedCycles.length} đang hiển thị`}
      />

      <AdminStatGrid>
        <AdminStatCard label="Tổng khóa" value={managedCycles.length} />
        <AdminStatCard label="Đang hoạt động" value={activeCycleCount} tone="primary" />
        <AdminStatCard label="Bản nháp" value={upcomingCycleCount} />
        <AdminStatCard label="Hiển thị công khai" value={publicCycleCount} />
      </AdminStatGrid>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <AdminTableToolbar
            icon={<SlidersHorizontal className="h-5 w-5" aria-hidden="true" />}
            title="Tinh chỉnh hàng đợi quản lý"
          >
              <AdminTableFilter label="Tìm khóa" className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Mã, tên, slug hoặc tóm tắt vận hành"
                    className="h-12 rounded-2xl border-border bg-primary-soft/35 pl-10 focus-visible:bg-card"
                  />
                </div>
              </AdminTableFilter>

              <AdminTableFilter label="Vòng đời">
                <NativeSelect
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as CycleFilterStatus)}
                  className="h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  {lifecycleSteps.map((status) => (
                    <option key={status} value={status}>{getCycleStatusLabel(status)}</option>
                  ))}
                </NativeSelect>
              </AdminTableFilter>
          </AdminTableToolbar>

          <AdminTableList>
            {filteredCycles.map((cycle) => {
              const lifecycleStatus = normalizeStatus(cycle.status);
              const isSelected = selectedCycle?.id === cycle.id;
              return (
                <AdminTableRow
                  key={cycle.id}
                  onClick={() => setSelectedCycleId(cycle.id)}
                  selected={isSelected}
                  ariaLabel={`Chọn khóa ${cycle.name}`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <AdminSoftBadge>
                          <Sparkles className="h-3.5 w-3.5" />
                          {cycle.code}
                        </AdminSoftBadge>
                        <AdminStatusBadge className={getStatusTone(cycle.status)}>
                          {getCycleStatusLabel(lifecycleStatus)}
                        </AdminStatusBadge>
                      </div>
                      <h4 className="mt-3 text-body-lg font-bold tracking-title text-foreground">{cycle.name}</h4>
                      <p className="mt-2 text-body-sm leading-relaxed text-muted-foreground">{cycle.summary}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <AdminSoftBadge>
                        <CalendarRange className="h-3.5 w-3.5" />
                        {cycle.startYear} - {cycle.endYear}
                      </AdminSoftBadge>
                      <AdminSoftBadge>
                        <Layers3 className="h-3.5 w-3.5" />
                        Thứ tự {cycle.displayOrder}
                      </AdminSoftBadge>
                    </div>
                  </div>
                </AdminTableRow>
              );
            })}

            {filteredCycles.length === 0 && (
              <AdminTableEmpty
                icon={<Flag className="h-6 w-6" aria-hidden="true" />}
                title="Không có khóa phù hợp"
                description="Điều chỉnh tìm kiếm hoặc bộ lọc vòng đời để mở rộng phạm vi quản lý."
              />
            )}
          </AdminTableList>
        </div>

        <div className="space-y-6 xl:col-span-5">
          {selectedCycle ? (
            <div className="rounded-3xl border border-border bg-card p-5 shadow-sm xl:sticky xl:top-24">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Không gian khóa</p>
                  <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">{selectedCycle.name}</h4>
                  <p className="mt-1 text-body-sm text-muted-foreground">{selectedCycle.slug}</p>
                </div>
                <AdminStatusBadge className={getStatusTone(selectedCycle.status)}>
                  {getCycleStatusLabel(normalizeStatus(selectedCycle.status))}
                </AdminStatusBadge>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <AdminDetailField label="Thời gian" value={`${selectedCycle.startYear} - ${selectedCycle.endYear}`} />
                <AdminDetailField label="Thứ tự hiển thị" value={selectedCycle.displayOrder} />
                <AdminDetailField label="Hiển thị" value={getVisibilityLabel(selectedCycle.visibility)} />
                <AdminDetailField label="Đăng ký" value={selectedCycle.registrationOpen ? "Đang mở" : "Đã đóng"} />
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-muted p-4">
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Tóm tắt vận hành</p>
                <p className="mt-3 text-body-sm leading-relaxed text-muted-foreground">{selectedCycle.summary}</p>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-border px-4 py-3">
                  <div>
                    <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Mức sẵn sàng bản đồ</p>
                    <p className="mt-1 text-body-sm text-muted-foreground">Xác định khóa này đã đủ điều kiện xuất hiện trong luồng bản đồ hay chưa.</p>
                  </div>
                  <span className={`rounded-full px-3 py-1.5 text-caption font-bold ${selectedCycle.mapReady ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
                    {selectedCycle.mapReady ? "Sẵn sàng" : "Cần thiết lập"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-border px-4 py-3">
                  <div>
                    <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Hiển thị khóa</p>
                    <p className="mt-1 text-body-sm text-muted-foreground">Khóa công khai có thể xuất hiện nhất quán trong các trải nghiệm cộng đồng.</p>
                  </div>
                  <span className={`rounded-full px-3 py-1.5 text-caption font-bold ${selectedCycle.visibility === "PUBLIC" ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
                    {getVisibilityLabel(selectedCycle.visibility)}
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-card p-4">
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Tiến trình vòng đời</p>
                <div className="mt-4 space-y-3">
                  {lifecycleSteps.map((step, index) => {
                    const stepReached = getStageIndex(normalizeStatus(selectedCycle.status)) >= index;
                    return (
                      <div key={step} className="flex items-start gap-3">
                        <div className={`mt-0.5 rounded-2xl p-2 ${stepReached ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
                          {stepReached ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="text-body-sm font-semibold text-foreground">{getCycleStatusLabel(step)}</p>
                          <p className="mt-1 text-body-sm text-muted-foreground">
                            {getLifecycleDescription(step)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={actionPending}
                  onClick={handleAdvanceCycle}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-6 py-3 text-body-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {getActionLabel(normalizeStatus(selectedCycle.status))}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="rounded-2xl border border-border bg-muted px-4 py-3 text-body-sm text-muted-foreground">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Mã hiện tại</p>
                  <p className="mt-1 font-semibold text-foreground">{selectedCycle.code}</p>
                </div>
                <div className="rounded-2xl border border-border bg-muted px-4 py-3 text-body-sm text-muted-foreground">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Mốc vận hành</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-foreground">
                    <Clock3 className="h-3.5 w-3.5 text-muted-foreground" />
                    {selectedCycle.startYear <= new Date().getFullYear() && selectedCycle.endYear >= new Date().getFullYear() ? "Trong khoảng" : "Ngoài năm hiện tại"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center xl:sticky xl:top-24">
              <Flag className="mx-auto h-12 w-12 text-border" />
              <h4 className="mt-4 text-h4 font-bold text-foreground">Chọn một khóa</h4>
              <p className="mt-2 text-body-sm text-muted-foreground">Chọn khóa trong hàng đợi quản lý để xem vòng đời và mức sẵn sàng vận hành.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
