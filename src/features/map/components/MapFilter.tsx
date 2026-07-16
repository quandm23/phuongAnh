"use client";

import { Filter, GraduationCap, Link2, PlusCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";

interface MapFilterProps {
  currentMemberName?: string | null;
  filteredProvinceCount: number;
  filteredScholarCount: number;
  selectedMajor: string;
  selectedProvince: string;
  showConnections: boolean;
  uniqueMajors: string[];
  uniqueProvinces: string[];
  onMajorChange: (value: string) => void;
  onOpenAddPin: () => void;
  onProvinceChange: (value: string) => void;
  onResetFilters: () => void;
  onToggleConnections: () => void;
}

const selectClassName =
  "appearance-none border-border bg-background pl-10 shadow-card focus-visible:ring-ring/70";

export function MapFilter({
  currentMemberName,
  filteredProvinceCount,
  filteredScholarCount,
  selectedMajor,
  selectedProvince,
  showConnections,
  uniqueMajors,
  uniqueProvinces,
  onMajorChange,
  onOpenAddPin,
  onProvinceChange,
  onResetFilters,
  onToggleConnections,
}: MapFilterProps) {
  const activeFilterCount = [
    selectedProvince !== "Tất cả",
    selectedMajor !== "Tất cả",
  ].filter(Boolean).length;

  return (
    <div className="rounded-3xl border border-border bg-background p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
            Bộ lọc
          </p>
          <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
            Thu hẹp phạm vi trên bản đồ
          </h4>
        </div>
        <div className="rounded-2xl border border-border bg-card px-3 py-2 text-right shadow-card">
          <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
            Đang bật
          </p>
          <p className="mt-1 text-body-lg font-bold tracking-title text-primary">
            {activeFilterCount}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-1">
        <div className="space-y-2">
          <Label className="text-body-sm font-semibold text-foreground">
            Tỉnh/Thành
          </Label>
          <div className="relative">
            <Filter className="absolute left-3.5 top-4 h-4 w-4 text-muted-foreground" />
            <NativeSelect
              className={selectClassName}
              value={selectedProvince}
              onChange={(event) => onProvinceChange(event.target.value)}
            >
              <option value="Tất cả">Tất cả tỉnh/thành</option>
              {uniqueProvinces
                .filter((province) => province !== "Tất cả")
                .map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
            </NativeSelect>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-body-sm font-semibold text-foreground">
            Đảo / nhóm quan tâm
          </Label>
          <div className="relative">
            <GraduationCap className="absolute left-3.5 top-4 h-4 w-4 text-muted-foreground" />
            <NativeSelect
              className={selectClassName}
              value={selectedMajor}
              onChange={(event) => onMajorChange(event.target.value)}
            >
              <option value="Tất cả">Tất cả đảo và lĩnh vực</option>
              {uniqueMajors
                .filter((major) => major !== "Tất cả")
                .map((major) => (
                  <option key={major} value={major}>
                    {major}
                  </option>
                ))}
            </NativeSelect>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {selectedProvince !== "Tất cả" && (
          <Badge className="border-border bg-secondary-soft text-primary shadow-none">
            Tỉnh/Thành: {selectedProvince}
          </Badge>
        )}
        {selectedMajor !== "Tất cả" && (
          <Badge className="border-border bg-primary-soft text-primary shadow-none">
            Đảo/Lĩnh vực: {selectedMajor}
          </Badge>
        )}
        {activeFilterCount === 0 && (
          <Badge className="border-border bg-card text-muted-foreground shadow-none">
            Chưa bật bộ lọc
          </Badge>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          onClick={onToggleConnections}
          className={cn(
            "h-auto rounded-2xl border-border py-3 text-primary hover:bg-primary-soft",
            showConnections && "bg-primary-soft",
          )}
        >
          <Link2 className="h-4 w-4" />
          {showConnections ? "Ẩn kết nối" : "Hiện kết nối"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onResetFilters}
          className="h-auto rounded-xl border-border py-3 text-muted-foreground hover:bg-card"
        >
          <RotateCcw className="h-4 w-4" />
          Xóa bộ lọc
        </Button>
        <Button
          type="button"
          onClick={onOpenAddPin}
          className="h-auto gap-1.5 rounded-xl bg-primary py-3 text-primary-foreground hover:bg-primary-hover sm:col-span-2"
        >
          <PlusCircle className="h-4 w-4" />
          Đặt dấu ấn của bạn
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 text-body-sm">
        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="p-3">
            <p className="text-caption uppercase tracking-eyebrow text-muted-foreground">
              Học giả hiển thị
            </p>
            <p className="mt-2 text-h3 font-bold tracking-title text-primary">
              {filteredScholarCount}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="p-3">
            <p className="text-caption uppercase tracking-eyebrow text-muted-foreground">
              Tỉnh/thành
            </p>
            <p className="mt-2 text-h3 font-bold tracking-title text-primary">
              {filteredProvinceCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {currentMemberName && (
        <div className="mt-4 rounded-2xl border border-border bg-secondary-soft px-4 py-3 text-caption text-primary">
          <p className="font-bold uppercase tracking-eyebrow">Thành viên hiện tại</p>
          <p className="mt-1 text-body-sm font-semibold">{currentMemberName}</p>
          <p className="mt-1 opacity-90">
            Hồ sơ của bạn có thể được làm nổi bật như một điểm sáng trên bản đồ.
          </p>
        </div>
      )}
    </div>
  );
}
