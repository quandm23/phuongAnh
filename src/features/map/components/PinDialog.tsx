"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, MapPin, Navigation, Sparkles, Target, X } from "lucide-react";
import type { MapCycle, MapIsland, MapProvince, PinDraft } from "@/types/app";

interface PinDialogProps {
  open: boolean;
  provinces: MapProvince[];
  islands: MapIsland[];
  cycles: MapCycle[];
  initialValue?: Partial<PinDraft>;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (value: PinDraft) => void;
}

const DEFAULT_DRAFT: PinDraft = {
  provinceId: "",
  islandId: "",
  cycleId: "",
  note: "",
  positionX: "50",
  positionY: "50",
};

function buildDraft(
  initialValue: Partial<PinDraft> | undefined,
  provinces: MapProvince[],
  islands: MapIsland[],
  cycles: MapCycle[],
): PinDraft {
  return {
    provinceId: initialValue?.provinceId ?? provinces[0]?.id ?? "",
    islandId: initialValue?.islandId ?? islands[0]?.id ?? "",
    cycleId: initialValue?.cycleId ?? cycles[0]?.id ?? "",
    note: initialValue?.note ?? DEFAULT_DRAFT.note,
    positionX: initialValue?.positionX ?? DEFAULT_DRAFT.positionX,
    positionY: initialValue?.positionY ?? DEFAULT_DRAFT.positionY,
  };
}

export function PinDialog({
  open,
  provinces,
  islands,
  cycles,
  initialValue,
  loading = false,
  onClose,
  onSubmit,
}: PinDialogProps) {
  const [draft, setDraft] = useState<PinDraft>(() =>
    buildDraft(initialValue, provinces, islands, cycles),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    setDraft(buildDraft(initialValue, provinces, islands, cycles));
    setErrorMessage(null);
  }, [open, initialValue, provinces, islands, cycles]);

  if (!open) {
    return null;
  }

  const handleChange = (field: keyof PinDraft, value: string) => {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const validate = () => {
    if (!draft.provinceId || !draft.islandId || !draft.cycleId) {
      return "Tỉnh/thành, đảo và khóa là bắt buộc.";
    }

    if (!draft.note.trim()) {
      return "Ghi chú ghim là bắt buộc.";
    }

    const positionX = Number(draft.positionX);
    const positionY = Number(draft.positionY);

    if (Number.isNaN(positionX) || positionX < 0 || positionX > 100) {
      return "Tọa độ X phải là số từ 0 đến 100.";
    }

    if (Number.isNaN(positionY) || positionY < 0 || positionY > 100) {
      return "Tọa độ Y phải là số từ 0 đến 100.";
    }

    return null;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationMessage = validate();
    if (validationMessage) {
      setErrorMessage(validationMessage);
      return;
    }

    setErrorMessage(null);
    onSubmit({
      ...draft,
      note: draft.note.trim(),
      positionX: Number(draft.positionX).toFixed(2),
      positionY: Number(draft.positionY).toFixed(2),
    });
  };

  const activeIsland = islands.find((island) => island.id === draft.islandId);
  const activeCycle = cycles.find((cycle) => cycle.id === draft.cycleId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[32px] border border-white/10 bg-white shadow-2xl">
        <div className="bg-[linear-gradient(135deg,#f7f2df_0%,#effaf4_55%,#ffffff_100%)] px-6 py-5 md:px-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại ghim"
            title="Đóng hộp thoại ghim"
            className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-white/80 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="max-w-xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Hộp thoại ghim
            </span>
            <h3 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
              Đặt một ghim học giả lên Tinh Hoa Map
            </h3>
            <p className="text-sm leading-relaxed text-gray-600">
              Hộp thoại này bám theo dữ liệu ghim của hệ thống: chọn tỉnh/thành, đảo, khóa rồi xác định ghi chú và tọa độ chính xác trên bản đồ.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6 md:p-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Tỉnh/Thành
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <select
                  value={draft.provinceId}
                  onChange={(event) => handleChange("provinceId", event.target.value)}
                  className="w-full appearance-none rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-[#014D2D] focus:outline-none"
                >
                  {provinces.map((province) => (
                    <option key={province.id} value={province.id}>
                      {province.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Đảo
              </label>
              <div className="relative">
                <Sparkles className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <select
                  value={draft.islandId}
                  onChange={(event) => handleChange("islandId", event.target.value)}
                  className="w-full appearance-none rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-[#014D2D] focus:outline-none"
                >
                  {islands.map((island) => (
                    <option key={island.id} value={island.id}>
                      {island.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Khóa
              </label>
              <div className="relative">
                <Navigation className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <select
                  value={draft.cycleId}
                  onChange={(event) => handleChange("cycleId", event.target.value)}
                  className="w-full appearance-none rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-[#014D2D] focus:outline-none"
                >
                  {cycles.map((cycle) => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-1.5 lg:col-span-8">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Ghi chú ghim
              </label>
              <textarea
                rows={4}
                maxLength={150}
                value={draft.note}
                onChange={(event) => handleChange("note", event.target.value)}
                className="w-full rounded-[24px] border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                placeholder="Mô tả ý nghĩa hoặc bối cảnh của vị trí ghim học giả này."
              />
              <p className="text-[11px] text-gray-400">{draft.note.length}/150 ký tự</p>
            </div>

            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                  Định vị
                </p>
                <div className="mt-4 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      Tọa độ X
                    </label>
                    <div className="relative">
                      <Target className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={draft.positionX}
                        onChange={(event) => handleChange("positionX", event.target.value)}
                        className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-[#014D2D] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      Tọa độ Y
                    </label>
                    <div className="relative">
                      <Target className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={draft.positionY}
                        onChange={(event) => handleChange("positionY", event.target.value)}
                        className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-[#014D2D] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-gray-100 bg-white p-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                Đảo đang chọn
              </p>
              <p className="mt-3 text-lg font-bold tracking-tight text-gray-900">
                {activeIsland?.name || "Chưa chọn đảo"}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-600">
                {activeIsland?.theme || "Chủ đề đảo sẽ hiển thị tại đây."}
              </p>
            </div>
            <div className="rounded-[24px] border border-gray-100 bg-white p-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                Khóa đang chọn
              </p>
              <p className="mt-3 text-lg font-bold tracking-tight text-gray-900">
                {activeCycle?.name || "Chưa chọn khóa"}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-600">
                {activeCycle
                  ? `${activeCycle.startYear} - ${activeCycle.endYear} • ${activeCycle.status}`
                  : "Tóm tắt khóa sẽ hiển thị tại đây."}
              </p>
            </div>
          </div>

          {errorMessage && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#014D2D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0A5C36] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Đang lưu ghim...
                </>
              ) : (
                <>
                  <MapPin className="h-4 w-4" />
                  Xác nhận ghim
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
