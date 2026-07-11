"use client";

import { ScanSearch, Search } from "lucide-react";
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

export function MapSearch({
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
    <Card className="rounded-[30px]">
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-muted-foreground">
            Thanh điều khiển
          </p>
          <CardTitle className="mt-2 text-xl">
            Tìm kiếm, lọc và tập trung
          </CardTitle>
        </div>
        <div className="rounded-2xl bg-primary/10 p-3 text-primary">
          <ScanSearch className="h-5 w-5" />
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tìm học giả
          </Label>
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Tên, trường học hoặc lĩnh vực quan tâm"
              className="rounded-2xl py-3 pl-10"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
            />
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
