"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  Eye,
  Globe2,
  GraduationCap,
  IdCard,
  Mail,
  Network,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import type { Event, EventDraft, MapCycle, MapIsland, MapPin, Scholar } from "@/types/app";
import { CycleManagementPanel } from "@/features/admin/components/CycleManagementPanel";
import { IslandManagementPanel } from "@/features/admin/components/IslandManagementPanel";
import { PinModerationPanel } from "@/features/admin/components/PinModerationPanel";
import { EventManagementPanel } from "@/features/admin/components/EventManagementPanel";
import { ExportManagementPanel } from "@/features/admin/components/ExportManagementPanel";
import { getAdminRoutePath } from "@/features/admin/config/adminRoutes";
import { AppImage } from "@/shared/components/AppImage";

interface AdminPanelProps {
  activeTab?: AdminTab;
  scholars: Scholar[];
  events: Event[];
  cycles?: MapCycle[];
  islands?: MapIsland[];
  pins?: MapPin[];
  onCreateEvent: (draft: EventDraft) => Promise<string>;
  onUpdateEvent: (eventId: string, draft: EventDraft) => Promise<void>;
  onDeleteEvent: (eventId: string) => Promise<void>;
  eventMutationPending?: boolean;
  onAdvanceCycle: (cycle: MapCycle, nextStatus: string) => void;
  cycleMutationPending?: boolean;
  onApprovePin: (pinId: string) => void;
  onRejectPin: (pinId: string, reason?: string) => void;
  pinMutationPending?: boolean;
  onApproveScholar: (scholarId: string) => void;
  onRejectScholar: (scholarId: string) => void;
}

export type AdminTab = "overview" | "verification" | "scholars" | "events" | "export" | "cycles" | "islands" | "pins" | "insights";
type ScholarStatusFilter = "ALL" | "VERIFIED" | "PENDING" | "STANDARD";

const revealTransition = {
  duration: 0.45,
  ease: [0.22, 1, 0.36, 1],
} as const;

function toPercent(value: number) {
  return `${Math.round(value)}%`;
}

function getScholarHealthLabel(scholar: Scholar) {
  if (scholar.badge && scholar.verified) {
    return {
      label: "Đã xác minh",
      tone: "border-amber-200 bg-amber-50 text-amber-800",
    };
  }

  if (scholar.emailScreenshot) {
    return {
      label: "Chờ duyệt",
      tone: "border-rose-200 bg-rose-50 text-rose-700",
    };
  }

  return {
    label: "Thành viên thường",
    tone: "border-slate-200 bg-slate-100 text-slate-600",
  };
}

function matchesScholarStatus(scholar: Scholar, status: ScholarStatusFilter) {
  if (status === "VERIFIED") {
    return scholar.badge && scholar.verified;
  }

  if (status === "PENDING") {
    return Boolean(scholar.emailScreenshot) && !scholar.verified;
  }

  if (status === "STANDARD") {
    return !scholar.badge && !scholar.emailScreenshot;
  }

  return true;
}

function getScholarManagementActionLabel(scholar: Scholar) {
  return scholar.badge ? "Gỡ huy hiệu" : "Cấp huy hiệu";
}

function getScholarManagementActionTone(scholar: Scholar) {
  return scholar.badge
    ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
    : "bg-primary text-white hover:bg-primary/90";
}

function getEventStatusLabel(status: Event["status"]) {
  switch (status) {
    case "registering":
      return "Đang mở đăng ký";
    case "upcoming":
      return "Sắp diễn ra";
    case "draft":
      return "Bản nháp";
    case "ended":
      return "Đã kết thúc";
    default:
      return status;
  }
}

export function AdminPanel({
  activeTab = "overview",
  scholars,
  events,
  cycles,
  islands,
  pins,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  eventMutationPending,
  onAdvanceCycle,
  cycleMutationPending,
  onApprovePin,
  onRejectPin,
  pinMutationPending,
  onApproveScholar,
  onRejectScholar,
}: AdminPanelProps) {
  const router = useRouter();
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);
  const [scholarSearchQuery, setScholarSearchQuery] = useState("");
  const [scholarStatusFilter, setScholarStatusFilter] = useState<ScholarStatusFilter>("ALL");
  const [scholarProvinceFilter, setScholarProvinceFilter] = useState("Tất cả");
  const [selectedScholarId, setSelectedScholarId] = useState<string | null>(null);

  const pendingScholars = useMemo(
    () => scholars.filter((scholar) => !scholar.verified && scholar.emailScreenshot),
    [scholars],
  );

  const verifiedScholars = useMemo(
    () => scholars.filter((scholar) => scholar.verified && scholar.badge),
    [scholars],
  );

  const uniqueProvinceCount = useMemo(
    () => new Set(scholars.map((scholar) => scholar.province)).size,
    [scholars],
  );

  const totalConnections = useMemo(
    () => scholars.reduce((total, scholar) => total + scholar.connections.length, 0),
    [scholars],
  );

  const averageConnections = scholars.length > 0 ? (totalConnections / scholars.length).toFixed(1) : "0.0";
  const verificationRate = scholars.length > 0 ? (verifiedScholars.length / scholars.length) * 100 : 0;
  const activeEvents = events.filter((event) => event.status !== "ended").length;

  const provinceBreakdown = useMemo(() => {
    return Array.from(
      scholars.reduce((map, scholar) => {
        map.set(scholar.province, (map.get(scholar.province) ?? 0) + 1);
        return map;
      }, new Map<string, number>()),
    )
      .map(([province, count]) => ({ province, count }))
      .sort((left, right) => right.count - left.count)
      .slice(0, 5);
  }, [scholars]);

  const majorBreakdown = useMemo(() => {
    return Array.from(
      scholars.reduce((map, scholar) => {
        const key = scholar.desiredMajor.trim() || "Undeclared";
        map.set(key, (map.get(key) ?? 0) + 1);
        return map;
      }, new Map<string, number>()),
    )
      .map(([major, count]) => ({ major, count }))
      .sort((left, right) => right.count - left.count)
      .slice(0, 5);
  }, [scholars]);

  const recentScholars = useMemo(() => scholars.slice(0, 6), [scholars]);

  const uniqueScholarProvinces = useMemo(
    () => ["Tất cả", ...Array.from(new Set(scholars.map((scholar) => scholar.province))).sort()],
    [scholars],
  );

  const scholarDirectory = useMemo(() => {
    const normalizedQuery = scholarSearchQuery.trim().toLowerCase();

    return scholars
      .filter((scholar) => {
        const matchesQuery =
          !normalizedQuery ||
          scholar.name.toLowerCase().includes(normalizedQuery) ||
          scholar.email.toLowerCase().includes(normalizedQuery) ||
          scholar.school.toLowerCase().includes(normalizedQuery) ||
          scholar.desiredMajor.toLowerCase().includes(normalizedQuery) ||
          scholar.province.toLowerCase().includes(normalizedQuery);
        const matchesStatus = matchesScholarStatus(scholar, scholarStatusFilter);
        const matchesProvince = scholarProvinceFilter === "Tất cả" || scholar.province === scholarProvinceFilter;
        return matchesQuery && matchesStatus && matchesProvince;
      })
      .sort((left, right) => {
        const leftWeight = left.emailScreenshot && !left.verified ? 0 : left.badge ? 1 : 2;
        const rightWeight = right.emailScreenshot && !right.verified ? 0 : right.badge ? 1 : 2;

        if (leftWeight !== rightWeight) {
          return leftWeight - rightWeight;
        }

        return left.name.localeCompare(right.name);
      });
  }, [scholars, scholarProvinceFilter, scholarSearchQuery, scholarStatusFilter]);

  const selectedScholar = useMemo(() => {
    return scholarDirectory.find((scholar) => scholar.id === selectedScholarId) ?? scholarDirectory[0] ?? null;
  }, [scholarDirectory, selectedScholarId]);

  const visibleVerifiedScholarCount = useMemo(
    () => scholarDirectory.filter((scholar) => scholar.badge && scholar.verified).length,
    [scholarDirectory],
  );

  const visiblePendingScholarCount = useMemo(
    () => scholarDirectory.filter((scholar) => Boolean(scholar.emailScreenshot) && !scholar.verified).length,
    [scholarDirectory],
  );

  const visibleProofCount = useMemo(
    () => scholarDirectory.filter((scholar) => Boolean(scholar.emailScreenshot)).length,
    [scholarDirectory],
  );

  const localizedStatCards = [
    {
      label: "Tổng học giả",
      value: scholars.length,
      helper: `${uniqueProvinceCount} tỉnh/thành có đại diện`,
      icon: Users,
      tone: "bg-white text-gray-900",
      iconTone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Học giả đã xác minh",
      value: verifiedScholars.length,
      helper: `${toPercent(verificationRate)} tỷ lệ xác minh`,
      icon: Award,
      tone: "bg-white text-gray-900",
      iconTone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Hồ sơ chờ duyệt",
      value: pendingScholars.length,
      helper: pendingScholars.length > 0 ? "Cần xử lý" : "Hàng đợi đang trống",
      icon: ShieldAlert,
      tone: "bg-white text-gray-900",
      iconTone: "bg-rose-50 text-rose-700",
    },
    {
      label: "Sự kiện đang hoạt động",
      value: activeEvents,
      helper: `${events.length} sự kiện đang được theo dõi`,
      icon: CalendarDays,
      tone: "bg-white text-gray-900",
      iconTone: "bg-sky-50 text-sky-700",
    },
  ] as const;

  const localizedTabs: Array<{ id: AdminTab; label: string; helper: string }> = [
    { id: "overview", label: "Tổng quan", helper: "Nhịp điều hành" },
    { id: "verification", label: "Xác minh", helper: `${pendingScholars.length} chờ duyệt` },
    { id: "scholars", label: "Học giả", helper: `${scholars.length} hồ sơ` },
    { id: "events", label: "Sự kiện", helper: `${events.length} đang quản lý` },
    { id: "export", label: "Xuất bản", helper: `${verifiedScholars.length} sẵn sàng` },
    { id: "cycles", label: "Khóa", helper: `${cycles?.length ?? 4} đang theo dõi` },
    { id: "islands", label: "Đảo", helper: `${islands?.length ?? 4} đã tuyển chọn` },
    { id: "pins", label: "Ghim", helper: `${pins?.length ?? 3} đang kiểm duyệt` },
    { id: "insights", label: "Phân tích", helper: "Xu hướng phân bố" },
  ];

  const overviewCopy = {
    heroBadge: "Giai đoạn 7 Bảng điều khiển quản trị",
    heroTitle: "Điều hành cộng đồng Tinh Hoa bằng một trung tâm kiểm soát rõ ràng",
    heroDescription:
      "Rà soát xác minh học giả, theo dõi chất lượng kết nối và giữ hệ sinh thái cộng đồng vận hành bền vững sau sự kiện lớn. Bảng điều khiển này ưu tiên sự rõ ràng trong vận hành, không chỉ là các con số tổng.",
    verificationPulseLabel: "Nhịp xác minh",
    verificationPulseHint: "Tệp học giả đang mang huy hiệu chính thức của Tinh Hoa",
    averageConnectionsLabel: "Kết nối trung bình",
    averageConnectionsHint: "Số liên kết trung bình trên mỗi hồ sơ học giả",
    adminActionLabel: "Cần quản trị xử lý",
    adminActionHint: "Hồ sơ hiện đang chờ rà soát xác minh thủ công",
    navigationLabel: "Điều hướng quản trị",
    navigationTitle: "Các mô-đun điều hành",
    queueHealthLabel: "Sức khỏe hàng đợi",
    queuePending: "Chờ duyệt",
    queueVerified: "Đã xác minh",
    queueCoverage: "Độ phủ",
    overviewLabel: "Tổng quan điều hành",
    overviewTitle: "Trung tâm điều hành hôm nay",
    queueClear: "Tất cả hàng đợi duyệt đang thông suốt",
    queueNeedsReview: (count: number) => `${count} hồ sơ cần duyệt xác minh`,
    funnelLabel: "Phễu xác minh",
    funnelTitle: "Sức khỏe cấp huy hiệu",
    funnelVerified: "Đã xác minh",
    funnelPending: "Chờ duyệt",
    funnelStandard: "Thành viên thường",
    reviewQueueLabel: "Hàng đợi duyệt",
    reviewQueueTitle: "Hồ sơ ưu tiên đang chờ xử lý",
    reviewProof: "Xem minh chứng",
    approve: "Duyệt",
    reviewEmptyTitle: "Hàng đợi duyệt đang trống",
    reviewEmptyDescription: "Mọi minh chứng xác minh đã được xử lý.",
    provinceCoverageLabel: "Độ phủ tỉnh/thành",
    provinceCoverageTitle: "Tỉnh/thành có nhiều học giả nhất",
    scholarsUnit: "học giả",
    eventLabel: "Nhịp sự kiện",
    eventTitle: "Theo dõi kích hoạt cộng đồng",
  };

  return (
    <div className="mx-auto max-w-[1480px] space-y-10 px-6 py-10 lg:px-10" id="admin_dashboard_section">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={revealTransition}
        className="overflow-hidden rounded-[34px] border border-emerald-100/70 bg-[linear-gradient(135deg,#fbf8ef_0%,#f4fbf6_45%,#ffffff_100%)] shadow-sm"
      >
        <div className="grid grid-cols-1 gap-8 p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
          <div className="space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              {overviewCopy.heroBadge}
            </span>
            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
                {overviewCopy.heroTitle}
              </h1>
              <p className="max-w-3xl text-sm leading-relaxed text-gray-600 md:text-base">
                {overviewCopy.heroDescription}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
            <div className="rounded-[24px] border border-white/90 bg-white/90 p-4 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gray-400">
                {overviewCopy.verificationPulseLabel}
              </p>
              <p className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900">
                {toPercent(verificationRate)}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {overviewCopy.verificationPulseHint}
              </p>
            </div>
            <div className="rounded-[24px] border border-white/90 bg-primary p-4 text-white shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-100">
                {overviewCopy.averageConnectionsLabel}
              </p>
              <p className="mt-4 text-3xl font-extrabold tracking-tight">
                {averageConnections}
              </p>
              <p className="mt-1 text-sm text-emerald-100">
                {overviewCopy.averageConnectionsHint}
              </p>
            </div>
            <div className="rounded-[24px] border border-white/90 bg-amber-50 p-4 text-amber-950 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-amber-600">
                {overviewCopy.adminActionLabel}
              </p>
              <p className="mt-4 text-3xl font-extrabold tracking-tight">
                {pendingScholars.length}
              </p>
              <p className="mt-1 text-sm text-amber-800">
                {overviewCopy.adminActionHint}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      <section className="grid grid-cols-1 gap-8 xl:grid-cols-12 xl:gap-10">
        <aside className="space-y-6 xl:col-span-3">
          <div className="space-y-4 rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm xl:sticky xl:top-24">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                {overviewCopy.navigationLabel}
              </p>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-gray-900">
                {overviewCopy.navigationTitle}
              </h2>
            </div>

            <div className="space-y-2">
              {localizedTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => router.push(getAdminRoutePath(tab.id))}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition-all ${
                    activeTab === tab.id
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900 shadow-sm"
                      : "border-gray-100 bg-white text-gray-600 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{tab.label}</p>
                      <p className="mt-1 text-xs text-gray-400">{tab.helper}</p>
                    </div>
                    <ArrowRight className={`h-4 w-4 ${activeTab === tab.id ? "text-emerald-700" : "text-gray-300"}`} />
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-[24px] border border-gray-100 bg-muted/45 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                {overviewCopy.queueHealthLabel}
              </p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm">
                  <span className="text-gray-500">{overviewCopy.queuePending}</span>
                  <span className="font-bold text-gray-900">{pendingScholars.length}</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm">
                  <span className="text-gray-500">{overviewCopy.queueVerified}</span>
                  <span className="font-bold text-gray-900">{verifiedScholars.length}</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm">
                  <span className="text-gray-500">{overviewCopy.queueCoverage}</span>
                  <span className="font-bold text-gray-900">{uniqueProvinceCount} tỉnh/thành</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="space-y-6 xl:col-span-9">
          <section className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4">
            {localizedStatCards.map((card) => {
              const Icon = card.icon;
              return (
                <motion.article
                  key={card.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={revealTransition}
                  className={`rounded-[26px] border border-gray-100 p-5 shadow-sm ${card.tone}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gray-400">
                        {card.label}
                      </p>
                      <p className="mt-4 text-3xl font-extrabold tracking-tight">
                        {card.value}
                      </p>
                      <p className="mt-2 text-sm text-gray-500">{card.helper}</p>
                    </div>
                    <div className={`rounded-2xl p-3 ${card.iconTone}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </section>

          <section className="rounded-[32px] border border-gray-100 bg-white p-6 shadow-sm md:p-8">
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={revealTransition}
                  className="space-y-6"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                              {overviewCopy.funnelLabel}
                      </p>
                      <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
                        {overviewCopy.overviewTitle}
                      </h3>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {pendingScholars.length === 0 ? overviewCopy.queueClear : overviewCopy.queueNeedsReview(pendingScholars.length)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 xl:gap-10">
                    <div className="space-y-6 xl:col-span-7">
                      <div className="rounded-[28px] border border-gray-100 bg-[linear-gradient(135deg,#f7faf8_0%,#ffffff_100%)] p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                              Phễu xác minh
                            </p>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                              {overviewCopy.funnelTitle}
                            </h4>
                          </div>
                          <Activity className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="mt-5 space-y-3">
                          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                            <div className="h-full rounded-full bg-[linear-gradient(90deg,hsl(var(--primary))_0%,hsl(var(--accent))_100%)]" style={{ width: `${verificationRate}%` }} />
                          </div>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            <div className="rounded-2xl bg-white p-4 shadow-sm">
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">{overviewCopy.funnelVerified}</p>
                              <p className="mt-2 text-2xl font-extrabold text-gray-900">{verifiedScholars.length}</p>
                            </div>
                            <div className="rounded-2xl bg-white p-4 shadow-sm">
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">{overviewCopy.funnelPending}</p>
                              <p className="mt-2 text-2xl font-extrabold text-gray-900">{pendingScholars.length}</p>
                            </div>
                            <div className="rounded-2xl bg-white p-4 shadow-sm">
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">{overviewCopy.funnelStandard}</p>
                              <p className="mt-2 text-2xl font-extrabold text-gray-900">{scholars.length - verifiedScholars.length}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-[28px] border border-gray-100 p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                              {overviewCopy.reviewQueueLabel}
                            </p>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                              {overviewCopy.reviewQueueTitle}
                            </h4>
                          </div>
                          <IdCard className="h-5 w-5 text-rose-500" />
                        </div>
                        <div className="mt-5 space-y-3">
                          {pendingScholars.slice(0, 4).map((scholar) => (
                            <div key={scholar.id} className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-muted/45 p-4 md:flex-row md:items-center md:justify-between">
                              <div className="flex items-center gap-3">
                                <AppImage
                                  src={scholar.avatar}
                                  alt={scholar.name}
                                  width={48}
                                  height={48}
                                  referrerPolicy="no-referrer"
                                  className="h-12 w-12 rounded-xl object-cover"
                                />
                                <div>
                                  <p className="font-semibold text-gray-900">{scholar.name}</p>
                                  <p className="text-sm text-gray-500">{scholar.school}</p>
                                  <p className="text-xs text-gray-400">{scholar.email}</p>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {scholar.emailScreenshot && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedScreenshot(scholar.emailScreenshot ?? null)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                    {overviewCopy.reviewProof}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onApproveScholar(scholar.id)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-primary/90"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  {overviewCopy.approve}
                                </button>
                              </div>
                            </div>
                          ))}

                          {pendingScholars.length === 0 && (
                            <div className="rounded-[24px] border border-dashed border-emerald-200 bg-emerald-50/60 p-8 text-center">
                              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                              <h5 className="mt-4 text-lg font-bold text-gray-900">{overviewCopy.reviewEmptyTitle}</h5>
                              <p className="mt-2 text-sm text-gray-500">
                                {overviewCopy.reviewEmptyDescription}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6 xl:col-span-5">
                      <div className="rounded-[28px] border border-gray-100 p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                              {overviewCopy.provinceCoverageLabel}
                            </p>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                              {overviewCopy.provinceCoverageTitle}
                            </h4>
                          </div>
                          <Globe2 className="h-5 w-5 text-sky-600" />
                        </div>
                        <div className="mt-5 space-y-4">
                          {provinceBreakdown.map((item) => {
                            const percentage = scholars.length > 0 ? (item.count / scholars.length) * 100 : 0;
                            return (
                              <div key={item.province} className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="font-semibold text-gray-800">{item.province}</span>
                                  <span className="text-gray-500">{item.count} {overviewCopy.scholarsUnit}</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                  <div className="h-full rounded-full bg-[linear-gradient(90deg,#0F766E_0%,#10B981_100%)]" style={{ width: `${percentage}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-[28px] border border-gray-100 p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                              {overviewCopy.eventLabel}
                            </p>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                              {overviewCopy.eventTitle}
                            </h4>
                          </div>
                          <TrendingUp className="h-5 w-5 text-amber-600" />
                        </div>
                        <div className="mt-5 space-y-3">
                          {events.slice(0, 4).map((event) => (
                            <div key={event.id} className="rounded-2xl border border-gray-100 bg-muted/45 p-4">
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <p className="font-semibold text-gray-900">{event.name}</p>
                                  <p className="mt-1 text-xs text-gray-500">{event.location}</p>
                                </div>
                                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${
                                  event.status === "registering"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : event.status === "upcoming"
                                      ? "bg-amber-50 text-amber-700"
                                      : "bg-slate-100 text-slate-600"
                                }`}>
                                  {getEventStatusLabel(event.status)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "verification" && (
                <motion.div
                  key="verification"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={revealTransition}
                  className="space-y-6"
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                      Quy trình xác minh
                    </p>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
                      Rà soát minh chứng học bổng đã gửi
                    </h3>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-500">
                      Các hồ sơ này đã tải minh chứng email học bổng và đang chờ xác nhận thủ công trước khi được cấp huy hiệu Tinh Hoa chính thức.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {pendingScholars.map((scholar) => (
                      <article key={scholar.id} className="rounded-[28px] border border-gray-100 bg-muted/45 p-5">
                        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                          <div className="flex items-start gap-4">
                            <AppImage
                              src={scholar.avatar}
                              alt={scholar.name}
                              width={56}
                              height={56}
                              referrerPolicy="no-referrer"
                              className="h-14 w-14 rounded-2xl object-cover"
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-lg font-bold text-gray-900">{scholar.name}</h4>
                                <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-rose-700">
                            Chờ duyệt
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-gray-500">{scholar.school}</p>
                              <p className="mt-1 text-xs text-gray-400">{scholar.email} | {scholar.province}</p>
                              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                                Ngành định hướng: <span className="font-semibold text-gray-800">{scholar.desiredMajor}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 xl:justify-end">
                            {scholar.emailScreenshot && (
                              <button
                                type="button"
                                onClick={() => setSelectedScreenshot(scholar.emailScreenshot ?? null)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                              >
                                <Eye className="h-4 w-4" />
                              Mở minh chứng
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onApproveScholar(scholar.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary/90"
                            >
                              <Check className="h-4 w-4" />
                              Cấp huy hiệu
                            </button>
                            <button
                              type="button"
                              onClick={() => onRejectScholar(scholar.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 transition-colors hover:bg-rose-100"
                            >
                              <X className="h-4 w-4" />
                              Từ chối
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}

                    {pendingScholars.length === 0 && (
                      <div className="rounded-[28px] border border-dashed border-emerald-200 bg-emerald-50/50 p-12 text-center">
                        <ShieldCheck className="mx-auto h-12 w-12 text-emerald-600" />
                            <h4 className="mt-4 text-xl font-bold text-gray-900">Không có hồ sơ chờ xác minh</h4>
                        <p className="mt-2 text-sm text-gray-500">
                          Hàng đợi quản trị đã được xử lý xong ở thời điểm hiện tại.
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
              {activeTab === "scholars" && (
                <motion.div
                  key="scholars"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={revealTransition}
                  className="space-y-6"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                        Danh mục học giả
                      </p>
                      <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
                        Quản lý thành viên cộng đồng
                      </h3>
                      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-500">
                        Tìm kiếm, phân nhóm, rà soát và thao tác trên hồ sơ học giả từ một không gian làm việc duy nhất.
                      </p>
                    </div>
                    <div className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600">
                      {scholarDirectory.length} hiển thị trên tổng {scholars.length}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-4">
                    <div className="rounded-[24px] border border-gray-100 bg-muted/45 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                        Học giả đang hiển thị
                      </p>
                      <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">
                        {scholarDirectory.length}
                      </p>
                    </div>
                    <div className="rounded-[24px] border border-gray-100 bg-muted/45 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                        Đã xác minh trong bộ lọc
                      </p>
                      <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">
                        {visibleVerifiedScholarCount}
                      </p>
                    </div>
                    <div className="rounded-[24px] border border-gray-100 bg-muted/45 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                        Chờ duyệt trong bộ lọc
                      </p>
                      <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">
                        {visiblePendingScholarCount}
                      </p>
                    </div>
                    <div className="rounded-[24px] border border-gray-100 bg-muted/45 p-4 md:col-span-3 xl:col-span-1">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                        Minh chứng đã tải lên
                      </p>
                      <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">
                        {visibleProofCount}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 xl:gap-10">
                    <div className="space-y-6 xl:col-span-7">
                      <div className="rounded-[28px] border border-gray-100 bg-muted/45 p-5">
                        <div className="flex items-start gap-3">
                          <SlidersHorizontal className="mt-0.5 h-5 w-5 text-emerald-700" />
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                        Bộ lọc quản trị
                            </p>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                              Thu hẹp danh mục học giả
                            </h4>
                          </div>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
                          <div className="space-y-1.5 lg:col-span-3">
                            <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                              Tìm học giả
                            </label>
                            <div className="relative">
                              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                              <input
                                type="text"
                                value={scholarSearchQuery}
                                onChange={(event) => setScholarSearchQuery(event.target.value)}
                                placeholder="Tên, email, trường, ngành hoặc tỉnh/thành"
                                className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-primary focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                              Trạng thái
                            </label>
                            <select
                              value={scholarStatusFilter}
                              onChange={(event) => setScholarStatusFilter(event.target.value as ScholarStatusFilter)}
                              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-primary focus:outline-none"
                            >
                              <option value="ALL">Tất cả trạng thái</option>
                              <option value="VERIFIED">Đã xác minh</option>
                              <option value="PENDING">Chờ duyệt</option>
                              <option value="STANDARD">Thành viên thường</option>
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                              Tỉnh/thành
                            </label>
                            <select
                              value={scholarProvinceFilter}
                              onChange={(event) => setScholarProvinceFilter(event.target.value)}
                              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-primary focus:outline-none"
                            >
                              {uniqueScholarProvinces.map((province) => (
                                <option key={province} value={province}>
                                  {province}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                              Đặt lại bộ lọc
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setScholarSearchQuery("");
                                setScholarStatusFilter("ALL");
                                setScholarProvinceFilter("Tất cả");
                              }}
                              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                            >
                              Xóa bộ lọc
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {scholarDirectory.map((scholar) => {
                          const status = getScholarHealthLabel(scholar);
                          const isSelected = selectedScholar?.id === scholar.id;
                          return (
                            <button
                              key={scholar.id}
                              type="button"
                              onClick={() => setSelectedScholarId(scholar.id)}
                              className={`w-full rounded-[28px] border p-5 text-left transition-all ${
                                isSelected
                                  ? "border-emerald-200 bg-emerald-50/60 shadow-sm"
                                  : "border-gray-100 bg-white hover:border-gray-200 hover:bg-slate-50/70"
                              }`}
                            >
                              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div className="flex items-start gap-4">
                                  <AppImage
                                    src={scholar.avatar}
                                    alt={scholar.name}
                                    width={56}
                                    height={56}
                                    referrerPolicy="no-referrer"
                                    className="h-14 w-14 rounded-2xl object-cover"
                                  />
                                  <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <h4 className="text-lg font-bold text-gray-900">{scholar.name}</h4>
                                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${status.tone}`}>
                                        {status.label}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-sm text-gray-500">{scholar.school}</p>
                                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
                                        <Mail className="h-3.5 w-3.5" />
                                        {scholar.email}
                                      </span>
                                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
                                        <Globe2 className="h-3.5 w-3.5" />
                                        {scholar.province}
                                      </span>
                                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
                                        <GraduationCap className="h-3.5 w-3.5" />
                                        {scholar.desiredMajor}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary">
                                    <Network className="h-3.5 w-3.5" />
                                    {scholar.connections.length} kết nối
                                  </span>
                                  {scholar.emailScreenshot && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">
                                      <Eye className="h-3.5 w-3.5" />
                                      Đã tải minh chứng
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}

                        {scholarDirectory.length === 0 && (
                          <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-12 text-center">
                            <Users className="mx-auto h-12 w-12 text-gray-300" />
                            <h4 className="mt-4 text-xl font-bold text-gray-900">Không có học giả phù hợp với bộ lọc này</h4>
                            <p className="mt-2 text-sm text-gray-500">
                              Hãy nới rộng tìm kiếm hoặc bộ lọc để xem thêm hồ sơ.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-6 xl:col-span-5">
                      {selectedScholar ? (
                        <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm xl:sticky xl:top-24">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                                Không gian học giả
                              </p>
                              <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                                {selectedScholar.name}
                              </h4>
                              <p className="mt-1 text-sm text-gray-500">{selectedScholar.school}</p>
                            </div>
                            <AppImage
                              src={selectedScholar.avatar}
                              alt={selectedScholar.name}
                              width={64}
                              height={64}
                              referrerPolicy="no-referrer"
                              className="h-16 w-16 rounded-[20px] object-cover"
                            />
                          </div>

                          <div className="mt-5 flex flex-wrap gap-2">
                            <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] ${getScholarHealthLabel(selectedScholar).tone}`}>
                              {getScholarHealthLabel(selectedScholar).label}
                            </span>
                            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                              ID {selectedScholar.id}
                            </span>
                          </div>

                          <div className="mt-6 space-y-4">
                            <div className="rounded-2xl border border-gray-100 bg-muted/45 p-4">
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Liên hệ</p>
                              <p className="mt-2 text-sm font-semibold text-gray-900">{selectedScholar.email}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="rounded-2xl border border-gray-100 bg-muted/45 p-4">
                                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Tỉnh/thành</p>
                                <p className="mt-2 text-sm font-semibold text-gray-900">{selectedScholar.province}</p>
                              </div>
                              <div className="rounded-2xl border border-gray-100 bg-muted/45 p-4">
                                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Kết nối</p>
                                <p className="mt-2 text-sm font-semibold text-gray-900">{selectedScholar.connections.length}</p>
                              </div>
                            </div>
                            <div className="rounded-2xl border border-gray-100 bg-muted/45 p-4">
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Định hướng học tập</p>
                              <p className="mt-2 text-sm font-semibold text-gray-900">{selectedScholar.desiredMajor}</p>
                              <p className="mt-1 text-sm text-gray-500">{selectedScholar.interestField}</p>
                            </div>
                            <div className="rounded-2xl border border-gray-100 bg-muted/45 p-4">
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Giới thiệu</p>
                              <p className="mt-2 text-sm leading-relaxed text-gray-700">{selectedScholar.intro}</p>
                            </div>
                            <div className="rounded-2xl border border-gray-100 bg-muted/45 p-4">
                              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Định hướng</p>
                              <p className="mt-2 text-sm leading-relaxed text-gray-700">{selectedScholar.direction}</p>
                            </div>
                          </div>

                          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {selectedScholar.emailScreenshot && (
                              <button
                                type="button"
                                onClick={() => setSelectedScreenshot(selectedScholar.emailScreenshot ?? null)}
                                className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                              >
                                <Eye className="h-4 w-4" />
                                Mở minh chứng học bổng
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (selectedScholar.badge) {
                                  onRejectScholar(selectedScholar.id);
                                  return;
                                }
                                onApproveScholar(selectedScholar.id);
                              }}
                              className={`sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-sm font-bold transition-colors ${getScholarManagementActionTone(selectedScholar)}`}
                            >
                              <Check className="h-4 w-4" />
                              {getScholarManagementActionLabel(selectedScholar)}
                            </button>
                            {selectedScholar.emailScreenshot && !selectedScholar.badge && (
                              <button
                                type="button"
                                onClick={() => onRejectScholar(selectedScholar.id)}
                                className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 transition-colors hover:bg-rose-100"
                              >
                                <X className="h-4 w-4" />
                                Từ chối yêu cầu xác minh
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-12 text-center xl:sticky xl:top-24">
                          <IdCard className="mx-auto h-12 w-12 text-gray-300" />
                          <h4 className="mt-4 text-xl font-bold text-gray-900">Chọn một hồ sơ học giả</h4>
                          <p className="mt-2 text-sm text-gray-500">
                            Chọn một học giả từ danh mục bộ lọc để xem sức khỏe hồ sơ và thực hiện thao tác.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "events" && (
                <motion.div
                  key="events"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={revealTransition}
                  className="space-y-6"
                >
                  <EventManagementPanel
                    events={events}
                    onCreateEvent={onCreateEvent}
                    onUpdateEvent={onUpdateEvent}
                    onDeleteEvent={onDeleteEvent}
                    saving={eventMutationPending}
                  />
                </motion.div>
              )}

              {activeTab === "export" && (
                <motion.div
                  key="export"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={revealTransition}
                  className="space-y-6"
                >
                  <ExportManagementPanel scholars={scholars} pins={pins} />
                </motion.div>
              )}

              {activeTab === "cycles" && (
                <motion.div
                  key="cycles"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={revealTransition}
                  className="space-y-6"
                >
                  <CycleManagementPanel cycles={cycles} onAdvanceCycle={onAdvanceCycle} actionPending={cycleMutationPending} />
                </motion.div>
              )}

              {activeTab === "islands" && (
                <motion.div
                  key="islands"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={revealTransition}
                  className="space-y-6"
                >
                  <IslandManagementPanel islands={islands} />
                </motion.div>
              )}

              {activeTab === "pins" && (
                <motion.div
                  key="pins"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={revealTransition}
                  className="space-y-6"
                >
                  <PinModerationPanel pins={pins} onApprovePin={onApprovePin} onRejectPin={onRejectPin} actionPending={pinMutationPending} />
                </motion.div>
              )}

              {activeTab === "insights" && (
                <motion.div
                  key="insights"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={revealTransition}
                  className="space-y-6"
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                      Bảng phân tích
                    </p>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
                      Phân bổ và xu hướng hệ sinh thái
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 xl:gap-10">
                    <div className="space-y-6 xl:col-span-7">
                      <div className="rounded-[28px] border border-gray-100 p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                              Mật độ theo tỉnh/thành
                            </p>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                              Nơi học giả tập trung nhiều nhất
                            </h4>
                          </div>
                          <BarChart3 className="h-5 w-5 text-sky-600" />
                        </div>
                        <div className="mt-5 space-y-4">
                          {provinceBreakdown.map((item) => {
                            const percentage = scholars.length > 0 ? (item.count / scholars.length) * 100 : 0;
                            return (
                              <div key={item.province} className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="font-semibold text-gray-800">{item.province}</span>
                                  <span className="text-gray-500">{item.count} học giả</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                  <div className="h-full rounded-full bg-[linear-gradient(90deg,#0284C7_0%,#38BDF8_100%)]" style={{ width: `${percentage}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-[28px] border border-gray-100 p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                              Cụm học thuật
                            </p>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                              Các ngành được quan tâm nhiều nhất
                            </h4>
                          </div>
                          <TrendingUp className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="mt-5 space-y-4">
                          {majorBreakdown.map((item) => {
                            const percentage = scholars.length > 0 ? (item.count / scholars.length) * 100 : 0;
                            return (
                              <div key={item.major} className="space-y-2">
                                <div className="flex items-center justify-between gap-4 text-sm">
                                  <span className="font-semibold text-gray-800">{item.major}</span>
                                  <span className="text-gray-500">{item.count}</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                  <div className="h-full rounded-full bg-[linear-gradient(90deg,hsl(var(--primary))_0%,hsl(var(--accent))_100%)]" style={{ width: `${percentage}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6 xl:col-span-5">
                      <div className="rounded-[28px] border border-gray-100 bg-[linear-gradient(180deg,#ffffff_0%,#f7faf8_100%)] p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                              Sức khỏe cộng đồng
                            </p>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                              Chỉ số điều hành cấp cao
                            </h4>
                          </div>
                          <ShieldCheck className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="mt-5 grid grid-cols-1 gap-3">
                          <div className="rounded-2xl border border-gray-100 bg-white p-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Tỷ lệ xác minh</p>
                            <p className="mt-2 text-2xl font-extrabold text-gray-900">{toPercent(verificationRate)}</p>
                          </div>
                          <div className="rounded-2xl border border-gray-100 bg-white p-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Kết nối trung bình</p>
                            <p className="mt-2 text-2xl font-extrabold text-gray-900">{averageConnections}</p>
                          </div>
                          <div className="rounded-2xl border border-gray-100 bg-white p-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Áp lực chờ duyệt</p>
                            <p className="mt-2 text-2xl font-extrabold text-gray-900">{pendingScholars.length}</p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-[28px] border border-gray-100 p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                              Hồ sơ gần đây
                            </p>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-gray-900">
                              Những hồ sơ học giả mới nhất trong hệ thống
                            </h4>
                          </div>
                          <Users className="h-5 w-5 text-violet-600" />
                        </div>
                        <div className="mt-5 space-y-3">
                          {recentScholars.map((scholar) => (
                            <div key={scholar.id} className="flex items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-muted/45 p-3">
                              <div className="flex items-center gap-3">
                                <AppImage
                                  src={scholar.avatar}
                                  alt={scholar.name}
                                  width={40}
                                  height={40}
                                  referrerPolicy="no-referrer"
                                  className="h-10 w-10 rounded-xl object-cover"
                                />
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">{scholar.name}</p>
                                  <p className="text-xs text-gray-500">{scholar.province}</p>
                                </div>
                              </div>
                              {scholar.badge ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">
                                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                  Đã xác minh
                                </span>
                              ) : (
                                <span className="text-[11px] font-semibold text-gray-400">Thành viên thường</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </section>
      <AnimatePresence>
        {selectedScreenshot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={revealTransition}
              className="relative w-full max-w-3xl overflow-hidden rounded-[30px] bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedScreenshot(null)}
                aria-label="Đóng trình xem minh chứng"
                title="Đóng trình xem minh chứng"
                className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-gray-500 shadow-sm transition-colors hover:text-gray-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="border-b border-gray-100 px-6 py-5">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                  Trình xem minh chứng xác minh
                </p>
                <h3 className="mt-2 text-xl font-bold tracking-tight text-gray-900">
                  Ảnh chụp email học bổng đã gửi
                </h3>
              </div>
              <div className="bg-muted/45 p-5">
                <AppImage
                  src={selectedScreenshot}
                  alt="Minh chứng email học bổng"
                  width={1200}
                  height={800}
                  className="max-h-[70vh] w-full rounded-[24px] border border-gray-200 bg-white object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}



