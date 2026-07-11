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
import type { MapCycle } from "@/types/app";

type CycleLifecycleStatus = "DRAFT" | "UPCOMING" | "ACTIVE" | "COMPLETED" | "ARCHIVED";
type CycleFilterStatus = "ALL" | CycleLifecycleStatus;

type ManagedCycle = MapCycle & {
  summary: string;
  visibility: "PUBLIC" | "PRIVATE";
  registrationOpen: boolean;
  mapReady: boolean;
};

interface CycleManagementPanelProps {
  cycles?: MapCycle[];
}

function normalizeStatus(status: string): CycleLifecycleStatus {
  const normalized = status.trim().toUpperCase();

  if (
    normalized === "DRAFT" ||
    normalized === "UPCOMING" ||
    normalized === "ACTIVE" ||
    normalized === "COMPLETED" ||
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
          ? "This cycle is currently driving the main scholar journey and should remain operationally visible."
          : status === "UPCOMING"
            ? "This cycle is in preparation and can be staged before public release."
            : status === "COMPLETED"
              ? "This cycle is preserved as a community archive and reputation layer."
              : status === "ARCHIVED"
                ? "This cycle is archived and hidden from active operational focus."
                : "This cycle is still being drafted before launch.",
      visibility: status === "ACTIVE" || status === "COMPLETED" ? "PUBLIC" : "PRIVATE",
      registrationOpen: status === "ACTIVE" || status === "UPCOMING",
      mapReady: status === "ACTIVE" || status === "COMPLETED",
      displayOrder: cycle.displayOrder || index + 1,
    } satisfies ManagedCycle;
  });
}

function getStatusTone(status: string) {
  switch (normalizeStatus(status)) {
    case "ACTIVE":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "UPCOMING":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "COMPLETED":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "ARCHIVED":
      return "border-slate-200 bg-slate-100 text-slate-700";
    default:
      return "border-violet-200 bg-violet-50 text-violet-800";
  }
}

function getActionLabel(status: CycleLifecycleStatus) {
  switch (status) {
    case "DRAFT":
      return "Move to upcoming";
    case "UPCOMING":
      return "Activate cycle";
    case "ACTIVE":
      return "Mark completed";
    case "COMPLETED":
      return "Archive cycle";
    case "ARCHIVED":
      return "Restore draft";
    default:
      return "Advance cycle";
  }
}

function getStageIndex(status: CycleLifecycleStatus) {
  switch (status) {
    case "DRAFT":
      return 0;
    case "UPCOMING":
      return 1;
    case "ACTIVE":
      return 2;
    case "COMPLETED":
      return 3;
    case "ARCHIVED":
      return 4;
    default:
      return 0;
  }
}

const lifecycleSteps: CycleLifecycleStatus[] = ["DRAFT", "UPCOMING", "ACTIVE", "COMPLETED", "ARCHIVED"];

export function CycleManagementPanel({ cycles }: CycleManagementPanelProps) {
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
  const upcomingCycleCount = managedCycles.filter((cycle) => normalizeStatus(cycle.status) === "UPCOMING").length;
  const publicCycleCount = managedCycles.filter((cycle) => cycle.visibility === "PUBLIC").length;

  const handleBackendOnlyAction = () => {
    window.alert("Vui lòng dùng API cập nhật khóa để thay đổi trạng thái thật trên backend.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
            Cycle management
          </p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
            Manage scholar journey cycles
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-500">
            Control which cycle is active, which one is preparing next, and how cycle readiness affects map operations from backend data.
          </p>
        </div>
        <div className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600">
          {filteredCycles.length} visible of {managedCycles.length}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Total cycles</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{managedCycles.length}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Active cycles</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{activeCycleCount}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Upcoming cycles</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{upcomingCycleCount}</p>
        </div>
        <div className="rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Public visibility</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{publicCycleCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <div className="rounded-[28px] border border-gray-100 bg-[#FAF9F6] p-5">
            <div className="flex items-start gap-3">
              <SlidersHorizontal className="mt-0.5 h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Cycle filters</p>
                <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">Refine the management queue</h4>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="space-y-1.5 lg:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Tìm khóa</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Code, name, slug, or operational summary"
                    className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-[#014D2D] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Lifecycle</label>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as CycleFilterStatus)}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                >
                  <option value="ALL">All statuses</option>
                  {lifecycleSteps.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {filteredCycles.map((cycle) => {
              const lifecycleStatus = normalizeStatus(cycle.status);
              const isSelected = selectedCycle?.id === cycle.id;
              return (
                <button
                  key={cycle.id}
                  type="button"
                  onClick={() => setSelectedCycleId(cycle.id)}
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
                          {cycle.code}
                        </span>
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${getStatusTone(cycle.status)}`}>
                          {lifecycleStatus}
                        </span>
                      </div>
                      <h4 className="mt-3 text-lg font-bold tracking-tight text-gray-900">{cycle.name}</h4>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">{cycle.summary}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        <CalendarRange className="h-3.5 w-3.5" />
                        {cycle.startYear} - {cycle.endYear}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        <Layers3 className="h-3.5 w-3.5" />
                        Order {cycle.displayOrder}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredCycles.length === 0 && (
              <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-12 text-center">
                <Flag className="mx-auto h-12 w-12 text-gray-300" />
                <h4 className="mt-4 text-xl font-bold text-gray-900">No cycles match this view</h4>
                <p className="mt-2 text-sm text-gray-500">Adjust the search or lifecycle filter to widen the management scope.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 xl:col-span-5">
          {selectedCycle ? (
            <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm xl:sticky xl:top-24">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Cycle workspace</p>
                  <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">{selectedCycle.name}</h4>
                  <p className="mt-1 text-sm text-gray-500">{selectedCycle.slug}</p>
                </div>
                <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${getStatusTone(selectedCycle.status)}`}>
                  {normalizeStatus(selectedCycle.status)}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Timeline</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedCycle.startYear} - {selectedCycle.endYear}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Display order</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedCycle.displayOrder}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Visibility</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedCycle.visibility}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Registration</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{selectedCycle.registrationOpen ? "Open" : "Closed"}</p>
                </div>
              </div>

              <div className="mt-6 rounded-[24px] border border-gray-100 bg-[#FAF9F6] p-4">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Operational summary</p>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">{selectedCycle.summary}</p>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-gray-100 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Mức sẵn sàng bản đồ</p>
                    <p className="mt-1 text-sm text-gray-600">Controls whether this cycle can be exposed cleanly in map flows.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleBackendOnlyAction}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${selectedCycle.mapReady ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                  >
                    {selectedCycle.mapReady ? "Ready" : "Needs setup"}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-gray-100 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Cycle visibility</p>
                    <p className="mt-1 text-sm text-gray-600">Public cycles are easier to surface across community experiences.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleBackendOnlyAction}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${selectedCycle.visibility === "PUBLIC" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                  >
                    {selectedCycle.visibility}
                  </button>
                </div>
              </div>

              <div className="mt-6 rounded-[24px] border border-gray-100 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Lifecycle progress</p>
                <div className="mt-4 space-y-3">
                  {lifecycleSteps.map((step, index) => {
                    const stepReached = getStageIndex(normalizeStatus(selectedCycle.status)) >= index;
                    return (
                      <div key={step} className="flex items-start gap-3">
                        <div className={`mt-0.5 rounded-2xl p-2 ${stepReached ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                          {stepReached ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{step}</p>
                          <p className="mt-1 text-sm text-gray-500">
                            {step === "DRAFT" && "Initial setup before exposure to scholar-facing surfaces."}
                            {step === "UPCOMING" && "Prepared for launch sequencing and onboarding readiness."}
                            {step === "ACTIVE" && "Operationally live for core scholar experiences and pin usage."}
                            {step === "COMPLETED" && "Closed for new activity but still meaningful for archives and visibility."}
                            {step === "ARCHIVED" && "Retained for historical continuity and low-noise administration."}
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
                  {getActionLabel(normalizeStatus(selectedCycle.status))}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] px-4 py-3 text-sm text-gray-600">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Current code</p>
                  <p className="mt-1 font-semibold text-gray-900">{selectedCycle.code}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-[#FAF9F6] px-4 py-3 text-sm text-gray-600">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Operational clock</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-gray-900">
                    <Clock3 className="h-3.5 w-3.5 text-gray-400" />
                    {selectedCycle.startYear <= new Date().getFullYear() && selectedCycle.endYear >= new Date().getFullYear() ? "Within range" : "Outside current year"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-12 text-center xl:sticky xl:top-24">
              <Flag className="mx-auto h-12 w-12 text-gray-300" />
              <h4 className="mt-4 text-xl font-bold text-gray-900">Select a cycle</h4>
              <p className="mt-2 text-sm text-gray-500">Choose a cycle from the management queue to inspect its lifecycle and operating readiness.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
