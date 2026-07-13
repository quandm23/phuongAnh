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
import { AppImage } from "@/shared/components/AppImage";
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
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "PENDING":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "REJECTED":
      return "border-amber-200 bg-amber-50 text-amber-800";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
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

  const handleModerationAction = () => {
    if (!selectedPin || actionPending) {
      return;
    }

    if (selectedPin.moderationStatus === "APPROVED") {
      onRejectPin?.(selectedPin.id, "Ẩn ghim khỏi bản đồ từ trang quản trị");
      return;
    }

    onApprovePin?.(selectedPin.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Kiểm duyệt ghim</p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">Rà soát ghim học giả trên bản đồ</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-500">
            Kiểm duyệt ghim trước khi chúng trở thành tín hiệu cộng đồng đáng tin cậy trên Tinh Hoa Map.
          </p>
        </div>
        <div className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600">
          {filteredPins.length} đang hiển thị / {moderatedPins.length}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Tổng ghim</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{moderatedPins.length}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Đã duyệt</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{approvedPinCount}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Chờ duyệt</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{pendingPinCount}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Từ chối</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{rejectedPinCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <div className="rounded-[28px] border border-gray-100 bg-[#FAF9F6] p-5">
            <div className="flex items-start gap-3">
              <SlidersHorizontal className="mt-0.5 h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Bộ lọc kiểm duyệt</p>
                <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">Tinh chỉnh hàng đợi ghim</h4>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="space-y-1.5 lg:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Tìm ghim</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Học giả, tỉnh/thành, đảo, khóa hoặc ghi chú vị trí"
                    className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-[#014D2D] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Trạng thái</label>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as PinModerationFilter)}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  {moderationSteps.map((status) => (
                    <option key={status} value={status}>{getModerationStatusLabel(status)}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {filteredPins.map((pin) => {
              const isSelected = selectedPin?.id === pin.id;
              const displayName = pin.scholarDisplayName || pin.scholarName;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setSelectedPinId(pin.id)}
                  className={`w-full rounded-[28px] border p-5 text-left transition-all ${
                    isSelected
                      ? "border-emerald-200 bg-emerald-50/60 shadow-sm"
                      : "border-gray-100 bg-white hover:border-gray-200 hover:bg-slate-50/70"
                  }`}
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
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-lg font-black text-emerald-800">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-lg font-bold tracking-tight text-gray-900">{displayName}</h4>
                          <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${getModerationTone(pin.moderationStatus)}`}>
                            {getModerationStatusLabel(pin.moderationStatus)}
                          </span>
                          {pin.verification.verified && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">
                              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                              Đã xác minh
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-gray-500">{pin.headline}</p>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
                            <MapPin className="h-3.5 w-3.5" />
                            {pin.provinceName}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
                            <Sparkles className="h-3.5 w-3.5" />
                            {pin.islandName}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
                            <Compass className="h-3.5 w-3.5" />
                            {pin.cycleName}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        {getVisibilityLabel(pin.visibility)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        {getMapAccuracyLabel(pin.mapAccuracy)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredPins.length === 0 && (
              <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-12 text-center">
                <MapPin className="mx-auto h-12 w-12 text-gray-300" />
                <h4 className="mt-4 text-xl font-bold text-gray-900">Không có ghim phù hợp</h4>
                <p className="mt-2 text-sm text-gray-500">Thử điều chỉnh tìm kiếm hoặc bộ lọc kiểm duyệt.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 xl:col-span-5">
          {selectedPin ? (
            <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm xl:sticky xl:top-24">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Không gian ghim</p>
                  <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">{selectedPin.scholarDisplayName || selectedPin.scholarName}</h4>
                  <p className="mt-1 text-sm text-gray-500">{selectedPin.provinceName} • {selectedPin.islandName}</p>
                </div>
                <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${getModerationTone(selectedPin.moderationStatus)}`}>
                  {getModerationStatusLabel(selectedPin.moderationStatus)}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Khóa</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedPin.cycleName}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Hiển thị</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{getVisibilityLabel(selectedPin.visibility)}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Tọa độ X</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedPin.positionX}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Tọa độ Y</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedPin.positionY}</p>
                </div>
              </div>

              <div className="mt-6 rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Ghi chú kiểm duyệt</p>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">{selectedPin.flaggedReason}</p>
              </div>

              <div className="mt-6 rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Câu chuyện vị trí</p>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">{selectedPin.note}</p>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-gray-100 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Hiển thị công khai</p>
                    <p className="mt-1 text-sm text-gray-600">Quyết định ghim có được hiển thị rộng rãi cho cộng đồng học giả hay không.</p>
                  </div>
                  <button
                    type="button"
                    disabled={actionPending}
                    onClick={handleModerationAction}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${selectedPin.visibility === "PUBLIC" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {getVisibilityLabel(selectedPin.visibility)}
                  </button>
                </div>
              </div>

              <div className="mt-6 rounded-[24px] border border-gray-100 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Tiến trình kiểm duyệt</p>
                <div className="mt-4 space-y-3">
                  {moderationSteps.map((step, index) => {
                    const stepReached = getModerationStageIndex(selectedPin.moderationStatus) >= index;
                    return (
                      <div key={step} className="flex items-start gap-3">
                        <div className={`mt-0.5 rounded-2xl p-2 ${stepReached ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                          {stepReached ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{getModerationStatusLabel(step)}</p>
                          <p className="mt-1 text-sm text-gray-500">{getModerationStepDescription(step)}</p>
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
                  onClick={handleModerationAction}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#014D2D] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36]"
                >
                  {getModerationActionLabel(selectedPin.moderationStatus)}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] px-4 py-3 text-sm text-gray-600">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Xác minh</p>
                  <p className="mt-1 font-semibold text-gray-900">{selectedPin.verification.status}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] px-4 py-3 text-sm text-gray-600">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Độ chính xác bản đồ</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-gray-900">
                    {selectedPin.moderationStatus === "REJECTED" ? <ShieldAlert className="h-3.5 w-3.5 text-amber-600" /> : <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                  {getMapAccuracyLabel(selectedPin.mapAccuracy)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-12 text-center xl:sticky xl:top-24">
              <MapPin className="mx-auto h-12 w-12 text-gray-300" />
              <h4 className="mt-4 text-xl font-bold text-gray-900">Chọn một ghim</h4>
              <p className="mt-2 text-sm text-gray-500">Chọn ghim học giả từ hàng đợi để xem chất lượng vị trí và quyết định hiển thị.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
