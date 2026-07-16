"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Compass,
  Eye,
  EyeOff,
  Map,
  Palette,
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
import type { MapIsland } from "@/types/app";

type IslandClusterStatus = "DRAFT" | "CURATED" | "LIVE" | "ARCHIVED";
type IslandFilterStatus = "ALL" | IslandClusterStatus;

type ManagedIsland = MapIsland & {
  status: IslandClusterStatus;
  visibility: "PUBLIC" | "PRIVATE";
  featured: boolean;
  mapReady: boolean;
  scholarFit: string;
};

interface IslandManagementPanelProps {
  islands?: MapIsland[];
}

const islandLifecycle: IslandClusterStatus[] = ["DRAFT", "CURATED", "LIVE", "ARCHIVED"];

function buildManagedIslands(islands?: MapIsland[]) {
  if (!islands || islands.length === 0) {
    return [];
  }

  return islands.map((island, index) => {
    const status = index === 0 ? "LIVE" : index === 1 ? "CURATED" : "DRAFT";
    return {
      ...island,
      status,
      visibility: status === "LIVE" ? "PUBLIC" : "PRIVATE",
      featured: index === 0,
      mapReady: index === 0,
      scholarFit: status === "LIVE"
        ? "Đảo đã sẵn sàng cho học giả thả ghim và khám phá câu chuyện."
        : status === "CURATED"
          ? "Đảo đã được tuyển chọn nhưng vẫn cần chuẩn bị trước khi hiển thị rộng rãi."
          : "Đảo cần hoàn thiện thêm thiết kế và định vị trước khi ra mắt.",
      displayOrder: island.displayOrder || index + 1,
    } satisfies ManagedIsland;
  });
}

function getIslandStatusTone(status: IslandClusterStatus) {
  switch (status) {
    case "LIVE":
      return "border-border bg-primary-soft text-primary";
    case "CURATED":
      return "border-info/25 bg-info/10 text-info";
    case "ARCHIVED":
      return "border-border bg-muted text-muted-foreground";
    default:
      return "border-primary/20 bg-info-soft text-primary";
  }
}

function getIslandActionLabel(status: IslandClusterStatus) {
  switch (status) {
    case "DRAFT":
      return "Chuyển sang tuyển chọn";
    case "CURATED":
      return "Ra mắt đảo";
    case "LIVE":
      return "Lưu trữ đảo";
    case "ARCHIVED":
      return "Khôi phục bản nháp";
    default:
      return "Cập nhật đảo";
  }
}

function getIslandStatusLabel(status: IslandClusterStatus) {
  switch (status) {
    case "DRAFT":
      return "Bản nháp";
    case "CURATED":
      return "Đã tuyển chọn";
    case "LIVE":
      return "Đang hoạt động";
    case "ARCHIVED":
      return "Lưu trữ";
    default:
      return status;
  }
}

function getIslandVisibilityLabel(visibility: ManagedIsland["visibility"]) {
  return visibility === "PUBLIC" ? "Công khai" : "Riêng tư";
}

function getIslandStepDescription(step: IslandClusterStatus) {
  switch (step) {
    case "DRAFT":
      return "Ý tưởng ban đầu trước khi hoàn thiện luật đảo và định vị.";
    case "CURATED":
      return "Câu chuyện, chủ đề và hướng thị giác đang được tinh chỉnh.";
    case "LIVE":
      return "Đảo đang hoạt động cho khám phá bản đồ và thả ghim học giả.";
    case "ARCHIVED":
      return "Đảo được lưu giữ cho tính liên tục lịch sử và tra cứu nhẹ.";
    default:
      return "";
  }
}

function getIslandStageIndex(status: IslandClusterStatus) {
  switch (status) {
    case "DRAFT":
      return 0;
    case "CURATED":
      return 1;
    case "LIVE":
      return 2;
    case "ARCHIVED":
      return 3;
    default:
      return 0;
  }
}

export function IslandManagementPanel({ islands }: IslandManagementPanelProps) {
  const managedIslands = useMemo(() => buildManagedIslands(islands), [islands]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<IslandFilterStatus>("ALL");
  const [selectedIslandId, setSelectedIslandId] = useState<string | null>(null);

  const filteredIslands = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return managedIslands
      .filter((island) => {
        const matchesQuery =
          !normalizedQuery ||
          island.name.toLowerCase().includes(normalizedQuery) ||
          island.code.toLowerCase().includes(normalizedQuery) ||
          island.slug.toLowerCase().includes(normalizedQuery) ||
          island.theme.toLowerCase().includes(normalizedQuery) ||
          island.description.toLowerCase().includes(normalizedQuery);
        const matchesStatus = statusFilter === "ALL" || island.status === statusFilter;
        return matchesQuery && matchesStatus;
      })
      .sort((left, right) => left.displayOrder - right.displayOrder);
  }, [managedIslands, searchQuery, statusFilter]);

  const selectedIsland = useMemo(() => {
    return filteredIslands.find((island) => island.id === selectedIslandId) ?? filteredIslands[0] ?? null;
  }, [filteredIslands, selectedIslandId]);

  const liveIslandCount = managedIslands.filter((island) => island.status === "LIVE").length;
  const featuredIslandCount = managedIslands.filter((island) => island.featured).length;
  const publicIslandCount = managedIslands.filter((island) => island.visibility === "PUBLIC").length;

  return (
    <div className="space-y-6">
      <AdminTableHeader
        eyebrow="Quản lý đảo"
        title="Quản lý các đảo chủ đề trên bản đồ"
        description="Theo dõi cách các đảo được tuyển chọn, hiển thị và chuẩn bị cho trải nghiệm thả ghim của học giả."
        meta={`${filteredIslands.length} đang hiển thị / ${managedIslands.length}`}
      />

      <AdminStatGrid>
        <AdminStatCard label="Tổng đảo" value={managedIslands.length} />
        <AdminStatCard label="Đảo hoạt động" value={liveIslandCount} tone="primary" />
        <AdminStatCard label="Đảo nổi bật" value={featuredIslandCount} />
        <AdminStatCard label="Hiển thị công khai" value={publicIslandCount} />
      </AdminStatGrid>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <AdminTableToolbar
            icon={<SlidersHorizontal className="h-5 w-5" aria-hidden="true" />}
            title="Tinh chỉnh không gian đảo"
          >
              <AdminTableFilter label="Tìm đảo" className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Mã, tên, slug, chủ đề hoặc mô tả"
                    className="h-12 rounded-2xl border-border bg-primary-soft/35 pl-10 focus-visible:bg-card"
                  />
                </div>
              </AdminTableFilter>

              <AdminTableFilter label="Vòng đời">
                <NativeSelect
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as IslandFilterStatus)}
                  className="h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  {islandLifecycle.map((status) => (
                    <option key={status} value={status}>{getIslandStatusLabel(status)}</option>
                  ))}
                </NativeSelect>
              </AdminTableFilter>
          </AdminTableToolbar>

          <AdminTableList>
            {filteredIslands.map((island) => {
              const isSelected = selectedIsland?.id === island.id;
              return (
                <AdminTableRow
                  key={island.id}
                  onClick={() => setSelectedIslandId(island.id)}
                  selected={isSelected}
                  ariaLabel={`Chọn đảo ${island.name}`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <AdminSoftBadge>
                          <Sparkles className="h-3.5 w-3.5" />
                          {island.code}
                        </AdminSoftBadge>
                        <AdminStatusBadge className={getIslandStatusTone(island.status)}>
                          {getIslandStatusLabel(island.status)}
                        </AdminStatusBadge>
                      </div>
                      <h4 className="mt-3 text-body-lg font-bold tracking-title text-foreground">{island.name}</h4>
                      <p className="mt-1 text-body-sm font-medium text-muted-foreground">{island.theme}</p>
                      <p className="mt-2 text-body-sm leading-relaxed text-muted-foreground">{island.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <AdminSoftBadge>
                        <Compass className="h-3.5 w-3.5" />
                        Thứ tự {island.displayOrder}
                      </AdminSoftBadge>
                      <AdminSoftBadge>
                        <Palette className="h-3.5 w-3.5" />
                        {getIslandVisibilityLabel(island.visibility)}
                      </AdminSoftBadge>
                    </div>
                  </div>
                </AdminTableRow>
              );
            })}

            {filteredIslands.length === 0 && (
              <AdminTableEmpty
                icon={<Map className="h-6 w-6" aria-hidden="true" />}
                title="Không có đảo phù hợp"
                description="Thử điều chỉnh tìm kiếm hoặc bộ lọc vòng đời."
              />
            )}
          </AdminTableList>
        </div>

        <div className="space-y-6 xl:col-span-5">
          {selectedIsland ? (
            <div className="rounded-3xl border border-border bg-card p-5 shadow-sm xl:sticky xl:top-24">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Không gian đảo</p>
                  <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">{selectedIsland.name}</h4>
                  <p className="mt-1 text-body-sm text-muted-foreground">{selectedIsland.slug}</p>
                </div>
                <AdminStatusBadge className={getIslandStatusTone(selectedIsland.status)}>
                  {getIslandStatusLabel(selectedIsland.status)}
                </AdminStatusBadge>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <AdminDetailField label="Chủ đề" value={selectedIsland.theme} />
                <AdminDetailField label="Thứ tự" value={selectedIsland.displayOrder} />
                <AdminDetailField label="Hiển thị" value={getIslandVisibilityLabel(selectedIsland.visibility)} />
                <AdminDetailField label="Sẵn sàng lên bản đồ" value={selectedIsland.mapReady ? "Sẵn sàng" : "Chưa sẵn sàng"} />
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-muted p-4">
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Độ phù hợp học giả</p>
                <p className="mt-3 text-body-sm leading-relaxed text-muted-foreground">{selectedIsland.scholarFit}</p>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-border px-4 py-3">
                  <div>
                    <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Vị trí nổi bật</p>
                    <p className="mt-1 text-body-sm text-muted-foreground">Đảo nổi bật được ưu tiên hơn trong khám phá và kể chuyện.</p>
                  </div>
                  <span className={`rounded-full px-3 py-1.5 text-caption font-bold ${selectedIsland.featured ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground"}`}>
                    {selectedIsland.featured ? "Nổi bật" : "Tiêu chuẩn"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-border px-4 py-3">
                  <div>
                    <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Hiển thị công khai</p>
                    <p className="mt-1 text-body-sm text-muted-foreground">Đảo công khai có thể xuất hiện rõ hơn trong bản đồ và hồ sơ.</p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-caption font-bold ${selectedIsland.visibility === "PUBLIC" ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
                    {selectedIsland.visibility === "PUBLIC" ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {getIslandVisibilityLabel(selectedIsland.visibility)}
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-card p-4">
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Tiến trình vòng đời</p>
                <div className="mt-4 space-y-3">
                  {islandLifecycle.map((step, index) => {
                    const stepReached = getIslandStageIndex(selectedIsland.status) >= index;
                    return (
                      <div key={step} className="flex items-start gap-3">
                        <div className={`mt-0.5 rounded-2xl p-2 ${stepReached ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
                          {stepReached ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="text-body-sm font-semibold text-foreground">{getIslandStatusLabel(step)}</p>
                          <p className="mt-1 text-body-sm text-muted-foreground">{getIslandStepDescription(step)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2 rounded-2xl border border-border bg-primary-soft px-4 py-3 text-center text-body-sm font-bold text-primary">
                  {getIslandActionLabel(selectedIsland.status)} cần được thực hiện qua cập nhật dữ liệu đảo thật.
                </div>
                <div className="rounded-2xl border border-border bg-muted px-4 py-3 text-body-sm text-muted-foreground">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Màu chính</p>
                  <p className="mt-1 inline-flex items-center gap-2 font-semibold text-foreground">
                    <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: selectedIsland.primaryColorHex }} />
                    {selectedIsland.primaryColorHex}
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-muted px-4 py-3 text-body-sm text-muted-foreground">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Màu phụ</p>
                  <p className="mt-1 inline-flex items-center gap-2 font-semibold text-foreground">
                    <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: selectedIsland.secondaryColorHex }} />
                    {selectedIsland.secondaryColorHex}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center xl:sticky xl:top-24">
              <Map className="mx-auto h-12 w-12 text-border" />
              <h4 className="mt-4 text-h4 font-bold text-foreground">Chọn một đảo</h4>
              <p className="mt-2 text-body-sm text-muted-foreground">Chọn đảo từ danh sách để xem mức sẵn sàng, hiển thị và trạng thái tuyển chọn.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
