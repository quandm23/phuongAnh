"use client";

import { Filter, GraduationCap, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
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
  "flex h-10 w-full appearance-none rounded-2xl border border-input bg-background py-3 pl-10 pr-4 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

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
    <div className="rounded-[24px] border border-border bg-muted/50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-muted-foreground">
            Bảng bộ lọc
          </p>
          <h4 className="mt-2 text-lg font-bold tracking-tight text-foreground">
            Thu hẹp phạm vi học giả trên bản đồ
          </h4>
        </div>
        <div className="rounded-2xl bg-card px-3 py-2 text-right shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Đang bật
          </p>
          <p className="mt-1 text-lg font-extrabold tracking-tight text-foreground">
            {activeFilterCount}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-1">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tỉnh/Thành
          </Label>
          <div className="relative">
            <Filter className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <select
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
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Ngành học
          </Label>
          <div className="relative">
            <GraduationCap className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <select
              className={selectClassName}
              value={selectedMajor}
              onChange={(event) => onMajorChange(event.target.value)}
            >
              <option value="Tất cả">Tất cả ngành học mong muốn</option>
              {uniqueMajors
                .filter((major) => major !== "Tất cả")
                .map((major) => (
                  <option key={major} value={major}>
                    {major}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {selectedProvince !== "Tất cả" && (
          <Badge variant="success">Tỉnh/Thành: {selectedProvince}</Badge>
        )}
        {selectedMajor !== "Tất cả" && (
          <Badge variant="warning">Ngành học: {selectedMajor}</Badge>
        )}
        {activeFilterCount === 0 && (
          <Badge variant="muted">Chưa có bộ lọc nào được bật</Badge>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant={showConnections ? "default" : "outline"}
          onClick={onToggleConnections}
          className={cn(
            "h-auto rounded-2xl py-3",
            showConnections && "bg-primary/10 text-primary hover:bg-primary/15",
          )}
        >
          {showConnections ? "Ẩn kết nối" : "Hiện kết nối"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onResetFilters}
          className="h-auto rounded-2xl py-3"
        >
          Xóa bộ lọc
        </Button>
        <Button
          type="button"
          onClick={onOpenAddPin}
          className="h-auto gap-1.5 rounded-2xl py-3 sm:col-span-2"
        >
          <PlusCircle className="h-4 w-4" />
          Thêm ghim của bạn
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <Card className="rounded-2xl">
          <CardContent className="p-3">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Học giả hiển thị
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
              {filteredScholarCount}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardContent className="p-3">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Tỉnh/Thành có kết quả
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
              {filteredProvinceCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {currentMemberName && (
        <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs text-primary">
          <p className="font-bold uppercase tracking-wider">Thành viên hiện tại</p>
          <p className="mt-1 text-sm font-semibold">{currentMemberName}</p>
          <p className="mt-1 opacity-80">
            Hồ sơ của bạn có thể được làm nổi bật trên bản đồ và được khám phá như mọi điểm học giả khác.
          </p>
        </div>
      )}
    </div>
  );
}
