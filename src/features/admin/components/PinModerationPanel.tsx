"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Compass,
  Eye,
  MapPin,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Star,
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
import { AdminConfirmReasonDialog } from "@/features/admin/components/AdminFormKit";
import { AppImage } from "@/shared/components/AppImage";
import {
  AdminTableEmpty,
  AdminTableFilter,
  AdminTableHeader,
  AdminTableList,
  AdminTableRow,
  AdminTableToolbar,
} from "@/shared/components/AdminTableSystem";
import type { MapPin as MapPinModel } from "@/types/app";

type PinModerationStatus = "PENDING" | "APPROVED" | "REJECTED";
type PinModerationFilter = "ALL" | PinModerationStatus;

type ModeratedPin = MapPinModel & {
  moderationStatus: PinModerationStatus;
  visibility: "PUBLIC" | "PRIVATE";
  flaggedReason: string;
  mapAccuracy: "PRECISE" | "APPROXIMATE" | "REVIEW";
};

interface PinModerationPanelProps {
  pins?: MapPinModel[];
  onApprovePin?: (pinId: string) => void;
  onRejectPin?: (pinId: string, reason?: string) => void;
  actionPending?: boolean;
}

const moderationSteps: PinModerationStatus[] = ["PENDING", "APPROVED", "REJECTED"];

function buildModeratedPins(pins?: MapPinModel[]) {
  if (!pins || pins.length === 0) {
    return [];
  }

  return pins.map((pin) => {
    const backendStatus = "moderationStatus" in pin ? String(pin.moderationStatus) : "PENDING";
    const moderationStatus: PinModerationStatus =
      backendStatus === "APPROVED" || backendStatus === "REJECTED" ? backendStatus : "PENDING";
    return {
      ...pin,
      moderationStatus,
      visibility: moderationStatus === "APPROVED" ? "PUBLIC" : "PRIVATE",
      flaggedReason:
        moderationStatus === "APPROVED"
          ? "Ghim đã sẵn sàng hiển thị trên bản đồ cộng đồng."
          : moderationStatus === "REJECTED"
            ? "Ghim đã bị từ chối và cần chỉnh sửa trước khi hiển thị."
            : "Ghim đang chờ quản trị viên kiểm duyệt trước khi hiển thị rộng rãi.",
      mapAccuracy: moderationStatus === "APPROVED" ? "PRECISE" : "REVIEW",
    } satisfies ModeratedPin;
  });
}

function getModerationTone(status: PinModerationStatus) {
  switch (status) {
    case "APPROVED":
      return "border-border bg-primary-soft text-primary";
    case "PENDING":
      return "border-info/25 bg-info/10 text-info";
    case "REJECTED":
      return "border-warning/25 bg-warning/10 text-warning";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function getModerationActionLabel(status: PinModerationStatus) {
  switch (status) {
    case "PENDING":
      return "Duyệt ghim";
    case "APPROVED":
      return "Ẩn ghim";
    case "REJECTED":
      return "Duyệt lại";
    default:
      return "Cập nhật kiểm duyệt";
  }
}

function getModerationStatusLabel(status: PinModerationStatus) {
  switch (status) {
    case "APPROVED":
      return "Đã duyệt";
    case "PENDING":
      return "Chờ duyệt";
    case "REJECTED":
      return "Từ chối";
    default:
      return status;
  }
}

function getVisibilityLabel(visibility: ModeratedPin["visibility"]) {
  return visibility === "PUBLIC" ? "Công khai" : "Riêng tư";
}

function getMapAccuracyLabel(accuracy: ModeratedPin["mapAccuracy"]) {
  switch (accuracy) {
    case "PRECISE":
      return "Chính xác";
    case "APPROXIMATE":
      return "Ước lượng";
    case "REVIEW":
      return "Cần rà soát";
    default:
      return accuracy;
  }
}

function getModerationStepDescription(step: PinModerationStatus) {
  switch (step) {
    case "PENDING":
      return "Ghim đang chờ kiểm duyệt trước khi hiển thị tin cậy.";
    case "APPROVED":
      return "Ghim đã sẵn sàng xuất hiện như một tín hiệu cộng đồng đáng tin cậy.";
    case "REJECTED":
      return "Ghim đã bị từ chối và cần chỉnh sửa trước khi hiển thị.";
    default:
      return "";
  }
}

function getModerationStageIndex(status: PinModerationStatus) {
  switch (status) {
    case "PENDING":
      return 0;
    case "APPROVED":
      return 1;
    case "REJECTED":
      return 2;
    default:
      return 0;
  }
}

export function PinModerationPanel({ pins, onApprovePin, onRejectPin, actionPending }: PinModerationPanelProps) {
  const moderatedPins = useMemo(() => buildModeratedPins(pins), [pins]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PinModerationFilter>("ALL");
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [moderationDialogOpen, setModerationDialogOpen] = useState(false);

  const filteredPins = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return moderatedPins.filter((pin) => {
      const matchesQuery =
        !normalizedQuery ||
        pin.scholarName.toLowerCase().includes(normalizedQuery) ||
        pin.scholarDisplayName.toLowerCase().includes(normalizedQuery) ||
        pin.provinceName.toLowerCase().includes(normalizedQuery) ||
        pin.islandName.toLowerCase().includes(normalizedQuery) ||
        pin.cycleName.toLowerCase().includes(normalizedQuery) ||
        pin.note.toLowerCase().includes(normalizedQuery);
      const matchesStatus = statusFilter === "ALL" || pin.moderationStatus === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [moderatedPins, searchQuery, statusFilter]);

  const selectedPin = useMemo(() => {
    return filteredPins.find((pin) => pin.id === selectedPinId) ?? filteredPins[0] ?? null;
  }, [filteredPins, selectedPinId]);

  const approvedPinCount = moderatedPins.filter((pin) => pin.moderationStatus === "APPROVED").length;
  const pendingPinCount = moderatedPins.filter((pin) => pin.moderationStatus === "PENDING").length;
  const rejectedPinCount = moderatedPins.filter((pin) => pin.moderationStatus === "REJECTED").length;

  const handleModerationAction = (reason?: string) => {
    if (!selectedPin || actionPending) {
      return;
    }

    if (selectedPin.moderationStatus === "APPROVED") {
      onRejectPin?.(selectedPin.id, reason?.trim() || "Ẩn ghim khỏi bản đồ từ trang quản trị");
      setModerationDialogOpen(false);
      return;
    }

    onApprovePin?.(selectedPin.id);
    setModerationDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <AdminTableHeader
        eyebrow="Kiểm duyệt ghim"
        title="Rà soát ghim học giả trên bản đồ"
        description="Kiểm duyệt ghim trước khi chúng trở thành tín hiệu cộng đồng đáng tin cậy trên Tinh Hoa Map."
        meta={`${filteredPins.length} đang hiển thị / ${moderatedPins.length}`}
      />

      <AdminStatGrid>
        <AdminStatCard label="Tổng ghim" value={moderatedPins.length} />
        <AdminStatCard label="Đã duyệt" value={approvedPinCount} tone="primary" />
        <AdminStatCard label="Chờ duyệt" value={pendingPinCount} />
        <AdminStatCard label="Từ chối" value={rejectedPinCount} tone="warning" />
      </AdminStatGrid>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <AdminTableToolbar
            icon={<SlidersHorizontal className="h-5 w-5" aria-hidden="true" />}
            title="Tinh chỉnh hàng đợi ghim"
          >
              <AdminTableFilter label="Tìm ghim" className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Học giả, tỉnh/thành, đảo, khóa hoặc ghi chú vị trí"
                    className="h-12 rounded-2xl border-border bg-primary-soft/35 pl-10 focus-visible:bg-card"
                  />
                </div>
              </AdminTableFilter>

              <AdminTableFilter label="Trạng thái">
                <NativeSelect
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as PinModerationFilter)}
                  className="h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  {moderationSteps.map((status) => (
                    <option key={status} value={status}>{getModerationStatusLabel(status)}</option>
                  ))}
                </NativeSelect>
              </AdminTableFilter>
          </AdminTableToolbar>

          <AdminTableList>
            {filteredPins.map((pin) => {
              const isSelected = selectedPin?.id === pin.id;
              const displayName = pin.scholarDisplayName || pin.scholarName;
              return (
                <AdminTableRow
                  key={pin.id}
                  onClick={() => setSelectedPinId(pin.id)}
                  selected={isSelected}
                  ariaLabel={`Chọn ghim của ${displayName}`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-start gap-4">
                      {pin.avatarUrl ? (
                        <AppImage
                          src={pin.avatarUrl}
                          alt={displayName}
                          width={56}
                          height={56}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 rounded-2xl object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-body-lg font-bold text-primary">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-body-lg font-bold tracking-title text-foreground">{displayName}</h4>
                          <AdminStatusBadge className={getModerationTone(pin.moderationStatus)}>
                            {getModerationStatusLabel(pin.moderationStatus)}
                          </AdminStatusBadge>
                          {pin.verification.verified && (
                          <AdminSoftBadge className="bg-warning/10 font-bold uppercase tracking-eyebrow text-warning">
                            <Star className="h-3 w-3 fill-warning text-warning" />
                            Đã xác minh
                          </AdminSoftBadge>
                          )}
                        </div>
                        <p className="mt-1 text-body-sm text-muted-foreground">{pin.headline}</p>
                        <div className="mt-3 flex flex-wrap gap-2 text-caption">
                          <AdminSoftBadge>
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {pin.provinceName}
                          </AdminSoftBadge>
                          <AdminSoftBadge>
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            {pin.islandName}
                          </AdminSoftBadge>
                          <AdminSoftBadge>
                            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                            {pin.cycleName}
                          </AdminSoftBadge>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <AdminSoftBadge>
                        {getVisibilityLabel(pin.visibility)}
                      </AdminSoftBadge>
                      <AdminSoftBadge>
                        {getMapAccuracyLabel(pin.mapAccuracy)}
                      </AdminSoftBadge>
                    </div>
                  </div>
                </AdminTableRow>
              );
            })}

            {filteredPins.length === 0 && (
              <AdminTableEmpty
                icon={<MapPin className="h-6 w-6" aria-hidden="true" />}
                title="Không có ghim phù hợp"
                description="Thử điều chỉnh tìm kiếm hoặc bộ lọc kiểm duyệt."
              />
            )}
          </AdminTableList>
        </div>

        <div className="space-y-6 xl:col-span-5">
          {selectedPin ? (
            <div className="rounded-3xl border border-border bg-card p-5 shadow-sm xl:sticky xl:top-24">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Không gian ghim</p>
                  <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">{selectedPin.scholarDisplayName || selectedPin.scholarName}</h4>
                  <p className="mt-1 text-body-sm text-muted-foreground">{selectedPin.provinceName} • {selectedPin.islandName}</p>
                </div>
                <AdminStatusBadge className={getModerationTone(selectedPin.moderationStatus)}>
                  {getModerationStatusLabel(selectedPin.moderationStatus)}
                </AdminStatusBadge>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <AdminDetailField label="Khóa" value={selectedPin.cycleName} highlight />
                <AdminDetailField label="Hiển thị" value={getVisibilityLabel(selectedPin.visibility)} />
                <AdminDetailField label="Tọa độ X" value={selectedPin.positionX} />
                <AdminDetailField label="Tọa độ Y" value={selectedPin.positionY} />
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-primary-soft/35 p-4">
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Ghi chú kiểm duyệt</p>
                <p className="mt-3 text-body-sm leading-relaxed text-muted-foreground">{selectedPin.flaggedReason}</p>
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-card p-4">
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Câu chuyện vị trí</p>
                <p className="mt-3 text-body-sm leading-relaxed text-muted-foreground">{selectedPin.note}</p>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-border px-4 py-3">
                  <div>
                    <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Hiển thị công khai</p>
                    <p className="mt-1 text-body-sm text-muted-foreground">Quyết định ghim có được hiển thị rộng rãi cho cộng đồng học giả hay không.</p>
                  </div>
                  <button
                  type="button"
                  disabled={actionPending}
                    onClick={() => setModerationDialogOpen(true)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-caption font-bold ${selectedPin.visibility === "PUBLIC" ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {getVisibilityLabel(selectedPin.visibility)}
                  </button>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-card p-4">
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Tiến trình kiểm duyệt</p>
                <div className="mt-4 space-y-3">
                  {moderationSteps.map((step, index) => {
                    const stepReached = getModerationStageIndex(selectedPin.moderationStatus) >= index;
                    return (
                      <div key={step} className="flex items-start gap-3">
                        <div className={`mt-0.5 rounded-2xl p-2 ${stepReached ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
                          {stepReached ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <Circle className="h-4 w-4" aria-hidden="true" />}
                        </div>
                        <div>
                          <p className="text-body-sm font-semibold text-foreground">{getModerationStatusLabel(step)}</p>
                          <p className="mt-1 text-body-sm text-muted-foreground">{getModerationStepDescription(step)}</p>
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
                  onClick={() => setModerationDialogOpen(true)}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-6 py-3 text-body-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active focus-visible:ring-primary/35"
                >
                  {getModerationActionLabel(selectedPin.moderationStatus)}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="rounded-2xl border border-border bg-muted px-4 py-3 text-body-sm text-muted-foreground">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Xác minh</p>
                  <p className="mt-1 font-semibold text-foreground">{selectedPin.verification.status}</p>
                </div>
                <div className="rounded-2xl border border-border bg-muted px-4 py-3 text-body-sm text-muted-foreground">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Độ chính xác bản đồ</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-foreground">
                    {selectedPin.moderationStatus === "REJECTED" ? <ShieldAlert className="h-3.5 w-3.5 text-warning" /> : <CheckCircle2 className="h-3.5 w-3.5 text-primary" />}
                  {getMapAccuracyLabel(selectedPin.mapAccuracy)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center xl:sticky xl:top-24">
              <MapPin className="mx-auto h-12 w-12 text-border" />
              <h4 className="mt-4 text-h4 font-bold text-foreground">Chọn một ghim</h4>
              <p className="mt-2 text-body-sm text-muted-foreground">Chọn ghim học giả từ hàng đợi để xem chất lượng vị trí và quyết định hiển thị.</p>
            </div>
          )}
        </div>
      </div>
      <AdminConfirmReasonDialog
        open={moderationDialogOpen}
        onOpenChange={setModerationDialogOpen}
        title={selectedPin?.moderationStatus === "APPROVED" ? "Ẩn ghim khỏi bản đồ" : "Duyệt ghim hiển thị"}
        description={
          selectedPin?.moderationStatus === "APPROVED"
            ? "Ghim đang công khai sẽ được chuyển sang trạng thái không hiển thị. Vui lòng ghi rõ lý do để đội vận hành có ngữ cảnh."
            : "Ghim sẽ được duyệt theo API hiện có và có thể xuất hiện trên bản đồ cộng đồng."
        }
        confirmLabel={selectedPin?.moderationStatus === "APPROVED" ? "Ẩn ghim" : "Duyệt ghim"}
        destructive={selectedPin?.moderationStatus === "APPROVED"}
        reasonRequired={selectedPin?.moderationStatus === "APPROVED"}
        reasonLabel="Lý do kiểm duyệt"
        reasonPlaceholder="Ví dụ: Nội dung cần chỉnh sửa trước khi công khai..."
        reasonHelper="Lý do được truyền vào callback kiểm duyệt hiện có, không thay đổi API."
        pending={actionPending}
        onConfirm={handleModerationAction}
      />
    </div>
  );
}
