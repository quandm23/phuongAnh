"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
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
        ? "Operational island ready for scholar pinning and narrative discovery."
        : status === "CURATED"
          ? "Curated but still being prepared for broader visibility."
          : "Needs more design and positioning clarity before launch.",
      displayOrder: island.displayOrder || index + 1,
    } satisfies ManagedIsland;
  });
}

function getIslandStatusTone(status: IslandClusterStatus) {
  switch (status) {
    case "LIVE":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "CURATED":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "ARCHIVED":
      return "border-slate-200 bg-slate-100 text-slate-700";
    default:
      return "border-violet-200 bg-violet-50 text-violet-800";
  }
}

function getIslandActionLabel(status: IslandClusterStatus) {
  switch (status) {
    case "DRAFT":
      return "Promote to curated";
    case "CURATED":
      return "Launch island";
    case "LIVE":
      return "Archive island";
    case "ARCHIVED":
      return "Restore draft";
    default:
      return "Advance island";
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

  const handleBackendOnlyAction = () => {
    window.alert("Vui lòng dùng API cập nhật đảo để thay đổi dữ liệu thật trên backend.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Island management</p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">Manage thematic map islands</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-500">
            Shape how islands are curated, exposed, and prepared for scholar pinning from backend data.
          </p>
        </div>
        <div className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600">
          {filteredIslands.length} visible of {managedIslands.length}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Total islands</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{managedIslands.length}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Live islands</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{liveIslandCount}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Featured islands</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{featuredIslandCount}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Public visibility</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{publicIslandCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <div className="rounded-[28px] border border-gray-100 bg-[#FAF9F6] p-5">
            <div className="flex items-start gap-3">
              <SlidersHorizontal className="mt-0.5 h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Island filters</p>
                <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">Refine the island workspace</h4>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="space-y-1.5 lg:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Tìm đảo</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Code, name, slug, theme, or description"
                    className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-[#014D2D] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Lifecycle</label>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as IslandFilterStatus)}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                >
                  <option value="ALL">All statuses</option>
                  {islandLifecycle.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {filteredIslands.map((island) => {
              const isSelected = selectedIsland?.id === island.id;
              return (
                <button
                  key={island.id}
                  type="button"
                  onClick={() => setSelectedIslandId(island.id)}
                  className={`w-full rounded-[28px] border p-5 text-left transition-all ${
                    isSelected
                      ? "border-emerald-200 bg-emerald-50/60 shadow-sm"
                      : "border-gray-100 bg-white hover:border-gray-200 hover:bg-slate-50/70"
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-700">
                          <Sparkles className="h-3.5 w-3.5" />
                          {island.code}
                        </span>
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${getIslandStatusTone(island.status)}`}>
                          {island.status}
                        </span>
                      </div>
                      <h4 className="mt-3 text-lg font-bold tracking-tight text-gray-900">{island.name}</h4>
                      <p className="mt-1 text-sm font-medium text-gray-500">{island.theme}</p>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">{island.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        <Compass className="h-3.5 w-3.5" />
                        Order {island.displayOrder}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        <Palette className="h-3.5 w-3.5" />
                        {island.visibility}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredIslands.length === 0 && (
              <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-12 text-center">
                <Map className="mx-auto h-12 w-12 text-gray-300" />
                <h4 className="mt-4 text-xl font-bold text-gray-900">No islands match this view</h4>
                <p className="mt-2 text-sm text-gray-500">Adjust the search or lifecycle filter to widen the management scope.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 xl:col-span-5">
          {selectedIsland ? (
            <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm xl:sticky xl:top-24">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Island workspace</p>
                  <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">{selectedIsland.name}</h4>
                  <p className="mt-1 text-sm text-gray-500">{selectedIsland.slug}</p>
                </div>
                <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${getIslandStatusTone(selectedIsland.status)}`}>
                  {selectedIsland.status}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Theme</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedIsland.theme}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Order</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedIsland.displayOrder}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Visibility</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedIsland.visibility}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Sẵn sàng lên bản đồ</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedIsland.mapReady ? "Ready" : "Not ready"}</p>
                </div>
              </div>

              <div className="mt-6 rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Độ phù hợp học giả</p>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">{selectedIsland.scholarFit}</p>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-gray-100 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Featured placement</p>
                    <p className="mt-1 text-sm text-gray-600">Featured islands deserve stronger discovery and storytelling priority.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleBackendOnlyAction}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${selectedIsland.featured ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}
                  >
                    {selectedIsland.featured ? "Featured" : "Standard"}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-gray-100 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Public visibility</p>
                    <p className="mt-1 text-sm text-gray-600">Public islands can be surfaced more confidently in map and profile experiences.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleBackendOnlyAction}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${selectedIsland.visibility === "PUBLIC" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                  >
                    {selectedIsland.visibility === "PUBLIC" ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {selectedIsland.visibility}
                  </button>
                </div>
              </div>

              <div className="mt-6 rounded-[24px] border border-gray-100 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Lifecycle progress</p>
                <div className="mt-4 space-y-3">
                  {islandLifecycle.map((step, index) => {
                    const stepReached = getIslandStageIndex(selectedIsland.status) >= index;
                    return (
                      <div key={step} className="flex items-start gap-3">
                        <div className={`mt-0.5 rounded-2xl p-2 ${stepReached ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                          {stepReached ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{step}</p>
                          <p className="mt-1 text-sm text-gray-500">
                            {step === "DRAFT" && "Early concept before island rules and positioning are finalized."}
                            {step === "CURATED" && "Story, theme, and visual direction are being refined for launch."}
                            {step === "LIVE" && "Island is active for map discovery, curation, and scholar pinning."}
                            {step === "ARCHIVED" && "Island is retained for historical continuity and low-noise reference."}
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
                  onClick={handleBackendOnlyAction}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#014D2D] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36]"
                >
                  {getIslandActionLabel(selectedIsland.status)}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] px-4 py-3 text-sm text-gray-600">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Primary color</p>
                  <p className="mt-1 inline-flex items-center gap-2 font-semibold text-gray-900">
                    <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: selectedIsland.primaryColorHex }} />
                    {selectedIsland.primaryColorHex}
                  </p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] px-4 py-3 text-sm text-gray-600">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Secondary color</p>
                  <p className="mt-1 inline-flex items-center gap-2 font-semibold text-gray-900">
                    <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: selectedIsland.secondaryColorHex }} />
                    {selectedIsland.secondaryColorHex}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-12 text-center xl:sticky xl:top-24">
              <Map className="mx-auto h-12 w-12 text-gray-300" />
              <h4 className="mt-4 text-xl font-bold text-gray-900">Select an island</h4>
              <p className="mt-2 text-sm text-gray-500">Choose an island from the management queue to inspect readiness, visibility, and curation status.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
