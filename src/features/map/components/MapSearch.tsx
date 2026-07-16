"use client";

import { memo } from "react";
import { ScanSearch, Search, X } from "lucide-react";
import { MapFilter } from "@/features/map/components/MapFilter";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MapSearchProps {
  currentMemberName?: string | null;
  filteredProvinceCount: number;
  filteredScholarCount: number;
  searchQuery: string;
  selectedMajor: string;
  selectedProvince: string;
  showConnections: boolean;
  uniqueMajors: string[];
  uniqueProvinces: string[];
  onMajorChange: (value: string) => void;
  onOpenAddPin: () => void;
  onProvinceChange: (value: string) => void;
  onResetFilters: () => void;
  onSearchChange: (value: string) => void;
  onToggleConnections: () => void;
}

function MapSearchBase({
  currentMemberName,
  filteredProvinceCount,
  filteredScholarCount,
  searchQuery,
  selectedMajor,
  selectedProvince,
  showConnections,
  uniqueMajors,
  uniqueProvinces,
  onMajorChange,
  onOpenAddPin,
  onProvinceChange,
  onResetFilters,
  onSearchChange,
  onToggleConnections,
}: MapSearchProps) {
  return (
    <Card className="rounded-4xl border-border bg-card shadow-card">
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
            Bảng điều khiển
          </p>
          <CardTitle className="mt-2 text-h4 text-foreground">
            Tìm và lọc học giả
          </CardTitle>
          <p className="mt-2 text-body-sm leading-6 text-muted-foreground">
            Tìm theo tên, trường hoặc lĩnh vực quan tâm. Bộ lọc không thay đổi
            dữ liệu gốc.
          </p>
        </div>
        <div className="rounded-2xl bg-primary-soft p-3 text-primary">
          <ScanSearch className="h-5 w-5" />
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label
            htmlFor="map-scholar-search"
            className="text-body-sm font-semibold text-foreground"
          >
            Tìm học giả
          </Label>
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input
              id="map-scholar-search"
              type="text"
              placeholder="Tên, trường học hoặc lĩnh vực quan tâm"
              className="h-12 rounded-2xl border-border bg-background pl-10 pr-12 text-foreground placeholder:text-muted-foreground focus-visible:ring-ring/70"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Xóa nội dung tìm kiếm"
                title="Xóa nội dung tìm kiếm"
                onClick={() => onSearchChange("")}
                className="absolute right-0.5 top-0.5 inline-flex h-11 w-11 items-center justify-center rounded-2xl text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/70"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <MapFilter
          currentMemberName={currentMemberName}
          filteredProvinceCount={filteredProvinceCount}
          filteredScholarCount={filteredScholarCount}
          selectedMajor={selectedMajor}
          selectedProvince={selectedProvince}
          showConnections={showConnections}
          uniqueMajors={uniqueMajors}
          uniqueProvinces={uniqueProvinces}
          onMajorChange={onMajorChange}
          onOpenAddPin={onOpenAddPin}
          onProvinceChange={onProvinceChange}
          onResetFilters={onResetFilters}
          onToggleConnections={onToggleConnections}
        />
      </CardContent>
    </Card>
  );
}

export const MapSearch = memo(MapSearchBase);
