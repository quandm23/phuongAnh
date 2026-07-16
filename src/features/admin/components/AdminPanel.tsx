"use client";

import { memo, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import {
  Activity,
  Award,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  Compass,
  Eye,
  Globe2,
  GraduationCap,
  IdCard,
  LogOut,
  Mail,
  Menu,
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
import type { LucideIcon } from "lucide-react";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import type { Event, EventDraft, MapCycle, MapIsland, MapPin, Scholar } from "@/types/app";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { AdminConfirmReasonDialog } from "@/features/admin/components/AdminFormKit";
import { getAdminRoutePath } from "@/features/admin/config/adminRoutes";
import { AppDialogContent } from "@/shared/components/AppDialog";
import { AppImage } from "@/shared/components/AppImage";
import { useAppContext } from "@/providers/AppContext";
import { ThemeToggle } from "@/shared/components/ThemeToggle";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { fadePreset, panelPreset, revealTransition, slidePreset } from "@/lib/motion";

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
type ScholarAdminAction = "approve" | "reject";

function AdminPanelSectionSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="h-28 animate-pulse rounded-3xl bg-primary-soft" />
      ))}
    </div>
  );
}

const CycleManagementPanel = dynamic(
  () => import("@/features/admin/components/CycleManagementPanel").then((mod) => mod.CycleManagementPanel),
  { loading: () => <AdminPanelSectionSkeleton /> },
);

const IslandManagementPanel = dynamic(
  () => import("@/features/admin/components/IslandManagementPanel").then((mod) => mod.IslandManagementPanel),
  { loading: () => <AdminPanelSectionSkeleton /> },
);

const PinModerationPanel = dynamic(
  () => import("@/features/admin/components/PinModerationPanel").then((mod) => mod.PinModerationPanel),
  { loading: () => <AdminPanelSectionSkeleton /> },
);

const AdminEventApiPage = dynamic(
  () => import("@/features/events/components/AdminEventApiPage").then((mod) => mod.AdminEventApiPage),
  { loading: () => <AdminPanelSectionSkeleton /> },
);

const ExportManagementPanel = dynamic(
  () => import("@/features/admin/components/ExportManagementPanel").then((mod) => mod.ExportManagementPanel),
  { loading: () => <AdminPanelSectionSkeleton /> },
);

function toPercent(value: number) {
  return `${Math.round(value)}%`;
}

function getScholarHealthLabel(scholar: Scholar) {
  if (scholar.badge && scholar.verified) {
    return {
      label: "Ðã xác minh",
      tone: "border-warning/25 bg-warning/10 text-warning",
    };
  }

  if (scholar.emailScreenshot) {
    return {
      label: "Ch? duy?t",
      tone: "border-destructive/25 bg-destructive/10 text-destructive",
    };
  }

  return {
    label: "Thành viên thu?ng",
    tone: "border-border bg-muted text-muted-foreground",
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
  return scholar.badge ? "G? huy hi?u" : "C?p huy hi?u";
}

function getScholarManagementActionTone(scholar: Scholar) {
  return scholar.badge
    ? "border border-destructive/25 bg-destructive/10 text-destructive hover:bg-destructive/10"
    : "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active";
}

function getEventStatusLabel(status: Event["status"]) {
  switch (status) {
    case "registering":
      return "Ðang m? dang ký";
    case "upcoming":
      return "S?p di?n ra";
    case "draft":
      return "B?n nháp";
    case "ended":
      return "Ðã k?t thúc";
    default:
      return status;
  }
}

function AdminPanelBase({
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
  const { currentUser, pendingCount, handleLogout } = useAppContext();
  void onCreateEvent;
  void onUpdateEvent;
  void onDeleteEvent;
  void eventMutationPending;
  void pendingCount;
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);
  const [scholarSearchQuery, setScholarSearchQuery] = useState("");
  const [scholarStatusFilter, setScholarStatusFilter] = useState<ScholarStatusFilter>("ALL");
  const [scholarProvinceFilter, setScholarProvinceFilter] = useState("T?t c?");
  const [selectedScholarId, setSelectedScholarId] = useState<string | null>(null);
  const [scholarAction, setScholarAction] = useState<{ scholar: Scholar; action: ScholarAdminAction } | null>(null);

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
    () => ["T?t c?", ...Array.from(new Set(scholars.map((scholar) => scholar.province))).sort()],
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
        const matchesProvince = scholarProvinceFilter === "T?t c?" || scholar.province === scholarProvinceFilter;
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

  const openScholarActionDialog = (scholar: Scholar, action: ScholarAdminAction) => {
    setScholarAction({ scholar, action });
  };

  const handleConfirmScholarAction = () => {
    if (!scholarAction) {
      return;
    }

    if (scholarAction.action === "approve") {
      onApproveScholar(scholarAction.scholar.id);
    } else {
      onRejectScholar(scholarAction.scholar.id);
    }

    setScholarAction(null);
  };

  useEffect(() => {
    if (!selectedScreenshot) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedScreenshot(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedScreenshot]);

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
      label: "T?ng h?c gi?",
      value: scholars.length,
      helper: `${uniqueProvinceCount} t?nh/thành có d?i di?n`,
      icon: Users,
      tone: "bg-card text-foreground",
      iconTone: "bg-primary-soft text-primary",
    },
    {
      label: "H?c gi? dã xác minh",
      value: verifiedScholars.length,
      helper: `${toPercent(verificationRate)} t? l? xác minh`,
      icon: Award,
      tone: "bg-card text-foreground",
      iconTone: "bg-warning/10 text-warning",
    },
    {
      label: "H? so ch? duy?t",
      value: pendingScholars.length,
      helper: pendingScholars.length > 0 ? "C?n x? lý" : "Hàng d?i dang tr?ng",
      icon: ShieldAlert,
      tone: "bg-card text-foreground",
      iconTone: "bg-destructive/10 text-destructive",
    },
    {
      label: "S? ki?n dang ho?t d?ng",
      value: activeEvents,
      helper: `${events.length} s? ki?n dang du?c theo dõi`,
      icon: CalendarDays,
      tone: "bg-card text-foreground",
      iconTone: "bg-info/10 text-info",
    },
  ] as const;

  const dashboardSummaryCards = [
    {
      label: "T?ng h?c gi?",
      value: scholars.length,
      helper: `${uniqueProvinceCount} t?nh/thành có d?i di?n`,
      icon: Users,
      tone: "bg-card text-foreground",
      iconTone: "bg-primary-soft text-primary",
    },
    {
      label: "Ðã xác minh",
      value: verifiedScholars.length,
      helper: `${toPercent(verificationRate)} t? l? xác minh`,
      icon: Award,
      tone: "bg-card text-foreground",
      iconTone: "bg-info-soft text-primary",
    },
    {
      label: "Ch? duy?t",
      value: pendingScholars.length,
      helper: pendingScholars.length > 0 ? "C?n x? lý" : "Hàng d?i dang tr?ng",
      icon: ShieldAlert,
      tone: "bg-card text-foreground",
      iconTone: "bg-warning/10 text-warning",
    },
    {
      label: "S? ki?n ho?t d?ng",
      value: activeEvents,
      helper: `${events.length} s? ki?n dang theo dõi`,
      icon: CalendarDays,
      tone: "bg-card text-foreground",
      iconTone: "bg-primary-soft text-primary",
    },
  ] as const;

  void localizedStatCards;

  const localizedTabs: Array<{ id: AdminTab; label: string; helper: string }> = [
    { id: "overview", label: "T?ng quan", helper: "Nh?p di?u hành" },
    { id: "verification", label: "Xác minh", helper: `${pendingScholars.length} ch? duy?t` },
    { id: "scholars", label: "H?c gi?", helper: `${scholars.length} h? so` },
    { id: "events", label: "S? ki?n", helper: `${events.length} dang qu?n lý` },
    { id: "export", label: "Xu?t b?n", helper: `${verifiedScholars.length} s?n sàng` },
    { id: "cycles", label: "Khóa", helper: `${cycles?.length ?? 4} dang theo dõi` },
    { id: "islands", label: "Ð?o", helper: `${islands?.length ?? 4} dã tuy?n ch?n` },
    { id: "pins", label: "Ghim", helper: `${pins?.length ?? 3} dang ki?m duy?t` },
    { id: "insights", label: "Phân tích", helper: "Xu hu?ng phân b?" },
  ];

  const shellTabLabels: Record<AdminTab, string> = {
    overview: "T?ng quan",
    verification: "Xác minh",
    scholars: "H?c gi?",
    events: "S? ki?n",
    export: "Xu?t b?n",
    cycles: "Khóa",
    islands: "Ð?o",
    pins: "Ghim",
    insights: "Phân tích",
  };
  const shellTabHelpers: Record<AdminTab, string> = {
    overview: "Nh?p di?u hành",
    verification: `${pendingScholars.length} ch? duy?t`,
    scholars: `${scholars.length} h? so`,
    events: `${events.length} dang qu?n lý`,
    export: `${verifiedScholars.length} s?n sàng`,
    cycles: `${cycles?.length ?? 4} dang theo dõi`,
    islands: `${islands?.length ?? 4} dã tuy?n ch?n`,
    pins: `${pins?.length ?? 3} dang ki?m duy?t`,
    insights: "Xu hu?ng phân b?",
  };
  const shellTabs = localizedTabs.map((tab) => ({
    ...tab,
    label: shellTabLabels[tab.id],
    helper: shellTabHelpers[tab.id],
  }));

  const overviewCopy = {
    heroBadge: "Giai do?n 7 B?ng di?u khi?n qu?n tr?",
    heroTitle: "Ði?u hành c?ng d?ng Tinh Hoa b?ng m?t trung tâm ki?m soát rõ ràng",
    heroDescription:
      "Rà soát xác minh h?c gi?, theo dõi ch?t lu?ng k?t n?i và gi? h? sinh thái c?ng d?ng v?n hành b?n v?ng sau s? ki?n l?n. B?ng di?u khi?n này uu tiên s? rõ ràng trong v?n hành, không ch? là các con s? t?ng.",
    verificationPulseLabel: "Nh?p xác minh",
    verificationPulseHint: "T?p h?c gi? dang mang huy hi?u chính th?c c?a Tinh Hoa",
    averageConnectionsLabel: "K?t n?i trung bình",
    averageConnectionsHint: "S? liên k?t trung bình trên m?i h? so h?c gi?",
    adminActionLabel: "C?n qu?n tr? x? lý",
    adminActionHint: "H? so hi?n dang ch? rà soát xác minh th? công",
    navigationLabel: "Ði?u hu?ng qu?n tr?",
    navigationTitle: "Các mô-dun di?u hành",
    queueHealthLabel: "S?c kh?e hàng d?i",
    queuePending: "Ch? duy?t",
    queueVerified: "Ðã xác minh",
    queueCoverage: "Ð? ph?",
    overviewLabel: "T?ng quan di?u hành",
    overviewTitle: "Trung tâm di?u hành hôm nay",
    queueClear: "T?t c? hàng d?i duy?t dang thông su?t",
    queueNeedsReview: (count: number) => `${count} h? so c?n duy?t xác minh`,
    funnelLabel: "Ph?u xác minh",
    funnelTitle: "S?c kh?e c?p huy hi?u",
    funnelVerified: "Ðã xác minh",
    funnelPending: "Ch? duy?t",
    funnelStandard: "Thành viên thu?ng",
    reviewQueueLabel: "Hàng d?i duy?t",
    reviewQueueTitle: "H? so uu tiên dang ch? x? lý",
    reviewProof: "Xem minh ch?ng",
    approve: "Duy?t",
    reviewEmptyTitle: "Hàng d?i duy?t dang tr?ng",
    reviewEmptyDescription: "M?i minh ch?ng xác minh dã du?c x? lý.",
    provinceCoverageLabel: "Ð? ph? t?nh/thành",
    provinceCoverageTitle: "T?nh/thành có nhi?u h?c gi? nh?t",
    scholarsUnit: "h?c gi?",
    eventLabel: "Nh?p s? ki?n",
    eventTitle: "Theo dõi kích ho?t c?ng d?ng",
  };

  const cleanShellTabs: Array<{ id: AdminTab; label: string; helper: string }> = [
    { id: "overview", label: "T?ng quan", helper: "Nh?p di?u hành" },
    { id: "verification", label: "Xác minh", helper: `${pendingScholars.length} ch? duy?t` },
    { id: "scholars", label: "H?c gi?", helper: `${scholars.length} h? so` },
    { id: "events", label: "S? ki?n", helper: `${events.length} dang qu?n lý` },
    { id: "export", label: "Xu?t b?n", helper: `${verifiedScholars.length} s?n sàng` },
    { id: "cycles", label: "Khóa", helper: `${cycles?.length ?? 4} dang theo dõi` },
    { id: "islands", label: "Ð?o", helper: `${islands?.length ?? 4} dã tuy?n ch?n` },
    { id: "pins", label: "Ghim", helper: `${pins?.length ?? 3} dang ki?m duy?t` },
    { id: "insights", label: "Phân tích", helper: "Xu hu?ng phân b?" },
  ];

  const overviewText = {
    overviewLabel: "T?ng quan di?u hành",
    overviewTitle: "Trung tâm di?u hành hôm nay",
    queueClear: "T?t c? hàng d?i duy?t dang thông su?t",
    queueNeedsReview: (count: number) => `${count} h? so c?n duy?t xác minh`,
    funnelLabel: "Hi?u su?t c?ng d?ng",
    funnelTitle: "S?c kh?e c?p huy hi?u",
    funnelVerified: "Ðã xác minh",
    funnelPending: "Ch? duy?t",
    funnelStandard: "Thành viên thu?ng",
    reviewQueueLabel: "Hàng d?i duy?t",
    reviewQueueTitle: "H? so uu tiên dang ch? x? lý",
    reviewProof: "Xem minh ch?ng",
    approve: "Duy?t",
    reviewEmptyTitle: "Hàng d?i duy?t dang tr?ng",
    reviewEmptyDescription: "M?i minh ch?ng xác minh dã du?c x? lý.",
    provinceCoverageLabel: "Ð? ph? t?nh/thành",
    provinceCoverageTitle: "T?nh/thành có nhi?u h?c gi? nh?t",
    scholarsUnit: "h?c gi?",
    eventLabel: "Nh?p s? ki?n",
    eventTitle: "Theo dõi kích ho?t c?ng d?ng",
  };

  const adminDashboardSummaryCards = [
    {
      label: "T\u1ed5ng h\u1ecdc gi\u1ea3",
      value: scholars.length,
      helper: `${uniqueProvinceCount} t\u1ec9nh/th\u00e0nh c\u00f3 \u0111\u1ea1i di\u1ec7n`,
      icon: Users,
      tone: "bg-card text-foreground",
      iconTone: "bg-primary-soft text-primary",
    },
    {
      label: "\u0110\u00e3 x\u00e1c minh",
      value: verifiedScholars.length,
      helper: `${toPercent(verificationRate)} t\u1ef7 l\u1ec7 x\u00e1c minh`,
      icon: Award,
      tone: "bg-card text-foreground",
      iconTone: "bg-info-soft text-primary",
    },
    {
      label: "Ch\u1edd duy\u1ec7t",
      value: pendingScholars.length,
      helper: pendingScholars.length > 0 ? "C\u1ea7n x\u1eed l\u00fd" : "H\u00e0ng \u0111\u1ee3i \u0111ang tr\u1ed1ng",
      icon: ShieldAlert,
      tone: "bg-card text-foreground",
      iconTone: "bg-warning/10 text-warning",
    },
    {
      label: "S\u1ef1 ki\u1ec7n ho\u1ea1t \u0111\u1ed9ng",
      value: activeEvents,
      helper: `${events.length} s\u1ef1 ki\u1ec7n \u0111ang theo d\u00f5i`,
      icon: CalendarDays,
      tone: "bg-card text-foreground",
      iconTone: "bg-primary-soft text-primary",
    },
  ] as const;

  const adminDashboardTabs: Array<{ id: AdminTab; label: string; helper: string }> = [
    { id: "overview", label: "T\u1ed5ng quan", helper: "Nh\u1ecbp \u0111i\u1ec1u h\u00e0nh" },
    { id: "verification", label: "X\u00e1c minh", helper: `${pendingScholars.length} ch\u1edd duy\u1ec7t` },
    { id: "scholars", label: "H\u1ecdc gi\u1ea3", helper: `${scholars.length} h\u1ed3 s\u01a1` },
    { id: "events", label: "S\u1ef1 ki\u1ec7n", helper: `${events.length} \u0111ang qu\u1ea3n l\u00fd` },
    { id: "export", label: "Xu\u1ea5t b\u1ea3n", helper: `${verifiedScholars.length} s\u1eb5n s\u00e0ng` },
    { id: "cycles", label: "Kh\u00f3a", helper: `${cycles?.length ?? 4} \u0111ang theo d\u00f5i` },
    { id: "islands", label: "\u0110\u1ea3o", helper: `${islands?.length ?? 4} \u0111\u00e3 tuy\u1ec3n ch\u1ecdn` },
    { id: "pins", label: "Ghim", helper: `${pins?.length ?? 3} \u0111ang ki\u1ec3m duy\u1ec7t` },
    { id: "insights", label: "Ph\u00e2n t\u00edch", helper: "Xu h\u01b0\u1edbng ph\u00e2n b\u1ed5" },
  ];

  const adminOverviewText = {
    overviewTitle: "Trung t\u00e2m \u0111i\u1ec1u h\u00e0nh h\u00f4m nay",
    queueClear: "T\u1ea5t c\u1ea3 h\u00e0ng \u0111\u1ee3i duy\u1ec7t \u0111ang th\u00f4ng su\u1ed1t",
    queueNeedsReview: (count: number) => `${count} h\u1ed3 s\u01a1 c\u1ea7n duy\u1ec7t x\u00e1c minh`,
    funnelLabel: "Hi\u1ec7u su\u1ea5t c\u1ed9ng \u0111\u1ed3ng",
    funnelTitle: "S\u1ee9c kh\u1ecfe c\u1ea5p huy hi\u1ec7u",
    funnelVerified: "\u0110\u00e3 x\u00e1c minh",
    funnelPending: "Ch\u1edd duy\u1ec7t",
    funnelStandard: "Th\u00e0nh vi\u00ean th\u01b0\u1eddng",
    reviewQueueLabel: "H\u00e0ng \u0111\u1ee3i duy\u1ec7t",
    reviewQueueTitle: "H\u1ed3 s\u01a1 \u01b0u ti\u00ean \u0111ang ch\u1edd x\u1eed l\u00fd",
    reviewProof: "Xem minh ch\u1ee9ng",
    approve: "Duy\u1ec7t",
    reviewEmptyTitle: "H\u00e0ng \u0111\u1ee3i duy\u1ec7t \u0111ang tr\u1ed1ng",
    reviewEmptyDescription: "M\u1ecdi minh ch\u1ee9ng x\u00e1c minh \u0111\u00e3 \u0111\u01b0\u1ee3c x\u1eed l\u00fd.",
    provinceCoverageLabel: "\u0110\u1ed9 ph\u1ee7 t\u1ec9nh/th\u00e0nh",
    provinceCoverageTitle: "T\u1ec9nh/th\u00e0nh c\u00f3 nhi\u1ec1u h\u1ecdc gi\u1ea3 nh\u1ea5t",
    scholarsUnit: "h\u1ecdc gi\u1ea3",
    eventLabel: "Nh\u1ecbp s\u1ef1 ki\u1ec7n",
    eventTitle: "Theo d\u00f5i k\u00edch ho\u1ea1t c\u1ed9ng \u0111\u1ed3ng",
  };

  void localizedStatCards;
  void dashboardSummaryCards;
  void shellTabs;
  void cleanShellTabs;
  void overviewCopy;
  void overviewText;

  const maxProvinceCount = Math.max(1, ...provinceBreakdown.map((item) => item.count));
  const maxMajorCount = Math.max(1, ...majorBreakdown.map((item) => item.count));
  const dashboardStatCards = [
    {
      label: "T?ng h?c gi?",
      value: scholars.length,
      helper: `${uniqueProvinceCount} t?nh/thành có d?i di?n`,
      icon: Users,
      tone: "bg-primary-soft text-primary",
    },
    {
      label: "Ðã xác minh",
      value: verifiedScholars.length,
      helper: `${toPercent(verificationRate)} t? l? xác minh`,
      icon: Award,
      tone: "bg-info-soft text-primary",
    },
    {
      label: "Ch? duy?t",
      value: pendingScholars.length,
      helper: pendingScholars.length > 0 ? "C?n x? lý th? công" : "Hàng d?i dang tr?ng",
      icon: ShieldAlert,
      tone: "bg-warning/10 text-warning",
    },
    {
      label: "S? ki?n ho?t d?ng",
      value: activeEvents,
      helper: `${events.length} s? ki?n dang theo dõi`,
      icon: CalendarDays,
      tone: "bg-info/10 text-info",
    },
  ] as const;

  void maxProvinceCount;
  void maxMajorCount;
  void dashboardStatCards;

  /*
  if (false) {
    return (

                <div className="rounded-4xl border border-border bg-card p-6 shadow-card">
                  <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">Ð? ph?</p>
                  <h3 className="mt-2 text-h3 font-bold tracking-title text-foreground">T?nh/thành n?i b?t</h3>
                  <div className="mt-6 space-y-4">
                    {provinceBreakdown.map((item) => (
                      <div key={item.province} className="space-y-2">
                        <div className="flex items-center justify-between text-body-sm">
                          <span className="font-bold text-foreground">{item.province}</span>
                          <span className="font-semibold text-muted-foreground">{item.count} h?c gi?</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-primary-soft">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${(item.count / maxProvinceCount) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="grid gap-6 2xl:grid-cols-[1fr_360px]">
                <div className="overflow-hidden rounded-4xl border border-border bg-card shadow-card">
                  <div className="flex flex-col gap-3 border-b border-border bg-background p-5 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">B?ng x? lý</p>
                      <h3 className="mt-1 text-h4 font-bold text-foreground">H? so ch? xác minh</h3>
                    </div>
                    <Button type="button" onClick={() => router.push(getAdminRoutePath("verification"))} className="rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary-hover active:bg-primary-active">
                      M? hàng d?i
                    </Button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-body-sm">
                      <thead className="bg-card text-caption font-bold tracking-eyebrow text-muted-foreground">
                        <tr>
                          <th scope="col" className="px-5 py-4">H?c gi?</th>
                          <th scope="col" className="px-5 py-4">T?nh/thành</th>
                          <th scope="col" className="px-5 py-4">Tru?ng</th>
                          <th scope="col" className="px-5 py-4 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {pendingScholars.slice(0, 5).map((scholar) => (
                          <tr key={scholar.id} className="transition hover:bg-primary-soft/45">
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <AppImage
                                  src={scholar.avatar}
                                  alt={scholar.name}
                                  width={44}
                                  height={44}
                                  referrerPolicy="no-referrer"
                                  className="h-11 w-11 rounded-2xl object-cover"
                                />
                                <div>
                                  <p className="font-bold text-foreground">{scholar.name}</p>
                                  <p className="text-caption text-muted-foreground">{scholar.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4 font-semibold text-muted-foreground">{scholar.province}</td>
                            <td className="px-5 py-4 text-muted-foreground">{scholar.school}</td>
                            <td className="px-5 py-4">
                              <div className="flex justify-end gap-2">
                                {scholar.emailScreenshot && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedScreenshot(scholar.emailScreenshot ?? null)}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-caption font-bold text-primary hover:bg-primary-soft"
                                  >
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    Xem
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openScholarActionDialog(scholar, "approve")}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-caption font-semibold text-primary-foreground hover:bg-primary-hover active:bg-primary-active"
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  Duy?t
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {pendingScholars.length === 0 && (
                    <div className="p-6 text-center">
                      <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
                      <h4 className="mt-4 text-body-lg font-bold text-foreground">Hàng d?i dang tr?ng</h4>
                      <p className="mt-2 text-body-sm text-muted-foreground">M?i minh ch?ng xác minh dã du?c x? lý.</p>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  <div className="rounded-4xl border border-border bg-card p-6 shadow-card">
                    <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">Ngành quan tâm</p>
                    <h3 className="mt-2 text-h4 font-bold text-foreground">Top linh v?c</h3>
                    <div className="mt-5 space-y-4">
                      {majorBreakdown.map((item) => (
                        <div key={item.major} className="space-y-2">
                          <div className="flex items-center justify-between gap-3 text-body-sm">
                            <span className="line-clamp-1 font-bold text-foreground">{item.major}</span>
                            <span className="font-semibold text-muted-foreground">{item.count}</span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-primary-soft">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${(item.count / maxMajorCount) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-4xl border border-border bg-card p-6 shadow-card">
                    <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">S? ki?n</p>
                    <h3 className="mt-2 text-h4 font-bold text-foreground">Nh?p kích ho?t</h3>
                    <div className="mt-5 space-y-3">
                      {events.slice(0, 3).map((event) => (
                        <div key={event.id} className="rounded-2xl border border-border bg-background p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-bold text-foreground">{event.name}</p>
                              <p className="mt-1 text-caption text-muted-foreground">{event.location}</p>
                            </div>
                            <span className="shrink-0 rounded-full bg-primary-soft px-2.5 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary">
                              {getEventStatusLabel(event.status)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>

        <Dialog open={Boolean(selectedScreenshot)} onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSelectedScreenshot(null);
          }
        }}>
          {selectedScreenshot && (
            <AppDialogContent showCloseButton={false} size="lg">
            <m.div
              {...fadePreset}
              className="overflow-hidden"
            >
              <m.div
                {...panelPreset}
                className="relative overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setSelectedScreenshot(null)}
                  aria-label="Ðóng trình xem minh ch?ng"
                  title="Ðóng trình xem minh ch?ng"
                  className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-card/90 text-muted-foreground shadow-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
                <div className="border-b border-border px-6 py-5">
                  <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">
                    Trình xem minh ch?ng
                  </p>
                  <DialogTitle className="mt-2 text-h4 font-bold tracking-title text-foreground">
                    ?nh ch?p email h?c b?ng dã g?i
                  </DialogTitle>
                </div>
                <div className="bg-background p-5">
                  <AppImage
                    src={selectedScreenshot}
                    alt="Minh ch?ng email h?c b?ng"
                    width={1200}
                    height={800}
                    className="max-h-[70vh] w-full rounded-2xl border border-border bg-card object-contain"
                  />
                </div>
              </m.div>
            </m.div>
            </AppDialogContent>
          )}
        </Dialog>
      </div>
    );
  }
  */

  const tabIcons: Record<AdminTab, LucideIcon> = {
    overview: Activity,
    verification: ShieldCheck,
    scholars: Users,
    events: CalendarDays,
    export: Award,
    cycles: SlidersHorizontal,
    islands: Globe2,
    pins: Network,
    insights: TrendingUp,
  };

  return (
    <div className="flex min-h-screen w-full bg-background font-sans text-foreground" id="admin_dashboard_section">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <m.div
            {...fadePreset}
            className="fixed inset-0 z-40 bg-overlay/40 backdrop-blur-sm xl:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <m.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={revealTransition}
              className="flex h-full w-72 flex-col space-y-4 border-r border-border bg-card p-4 shadow-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-primary-soft text-primary">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-body-sm font-bold tracking-title text-foreground">YOU BELONG</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="rounded-xl"
                  aria-label="Ðóng menu qu?n tr?"
                  title="Ðóng menu qu?n tr?"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </Button>
              </div>

              <div className="flex-1 space-y-1.5 overflow-y-auto">
                {adminDashboardTabs.map((tab) => {
                  const Icon = tabIcons[tab.id] || Compass;
                  return (
                    <m.button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setMobileSidebarOpen(false);
                        router.push(getAdminRoutePath(tab.id));
                      }}
                      className={`w-full rounded-2xl border px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35 ${
                        activeTab === tab.id
                          ? "border-border bg-primary-soft text-primary shadow-xs"
                          : "border-border bg-card text-muted-foreground hover:bg-primary-soft hover:text-primary"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Icon className={`h-4 w-4 ${activeTab === tab.id ? "text-primary" : "text-muted-foreground"}`} aria-hidden="true" />
                          <span className="text-body-sm font-semibold">{tab.label}</span>
                        </div>
                        {tab.id === "verification" && pendingScholars.length > 0 && (
                          <span className={`rounded-full px-2 py-0.5 text-caption font-bold ${
                            activeTab === tab.id ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground"
                          }`}>
                            {pendingScholars.length}
                          </span>
                        )}
                      </div>
                    </m.button>
                  );
                })}
              </div>

              {currentUser && (
                <div className="border-t border-border pt-4">
                  <div className="flex items-center gap-3">
                    <AppImage
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      width={40}
                      height={40}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-caption font-bold text-foreground">{currentUser.name}</p>
                      <p className="truncate text-caption text-muted-foreground">{currentUser.email}</p>
                    </div>
                  </div>
                </div>
              )}
            </m.div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Sidebar: Fixed, full-height on the left */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-border bg-card xl:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-primary-soft text-primary shadow-xs">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-body-sm font-bold text-foreground">YOU BELONG</h2>
            <p className="mt-0.5 text-caption font-bold text-muted-foreground">Trung tâm qu?n tr?</p>
          </div>
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto p-4">
          {adminDashboardTabs.map((tab) => {
            const Icon = tabIcons[tab.id] || Compass;
            return (
              <m.button
                key={tab.id}
                type="button"
                onClick={() => router.push(getAdminRoutePath(tab.id))}
                className={`w-full rounded-2xl border px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35 ${
                  activeTab === tab.id
                    ? "border-border bg-primary-soft text-primary shadow-xs"
                    : "border-border bg-card text-muted-foreground hover:bg-primary-soft hover:text-primary"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Icon className={`h-4.5 w-4.5 ${activeTab === tab.id ? "text-primary" : "text-muted-foreground"}`} aria-hidden="true" />
                    <span className="text-body-sm font-bold">{tab.label}</span>
                  </div>
                  {tab.id === "verification" && pendingScholars.length > 0 && (
                    <span className={`rounded-full px-2 py-0.5 text-caption font-bold ${
                      activeTab === tab.id ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground animate-pulse"
                    }`}>
                      {pendingScholars.length}
                    </span>
                  )}
                </div>
              </m.button>
            );
          })}
        </div>

        {currentUser && (
          <div className="border-t border-border bg-background p-4">
            <div className="flex items-center gap-3">
              <AppImage
                src={currentUser.avatar}
                alt={currentUser.name}
                width={40}
                height={40}
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-caption font-bold text-foreground">{currentUser.name}</p>
                <p className="truncate text-caption text-muted-foreground">{currentUser.email}</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-card/90 px-4 shadow-xs backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileSidebarOpen(true)}
              className="h-11 w-11 rounded-2xl border border-border xl:hidden"
              aria-label="M? menu qu?n tr?"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>
            <div className="hidden items-center gap-2 text-caption font-bold text-muted-foreground sm:flex">
              <span className="cursor-pointer transition hover:text-primary" onClick={() => router.push("/")}>YOU BELONG</span>
              <span>/</span>
              <span className="cursor-pointer transition hover:text-primary" onClick={() => router.push(getAdminRoutePath("overview"))}>Qu?n tr?</span>
              <span>/</span>
              <span className="text-foreground capitalize">{activeTab === "overview" ? "T\u1ed5ng quan" : adminDashboardTabs.find((tab) => tab.id === activeTab)?.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden max-w-xs md:block">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                placeholder="Tìm ki?m nhanh..."
                className="h-10 w-60 rounded-2xl border-border bg-background pl-9 pr-4 text-caption"
                disabled
              />
            </div>

            <ThemeToggle />
            <NotificationBell enabled={Boolean(currentUser)} />

            {currentUser && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAvatarOpen(!avatarOpen)}
                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-card shadow-xs focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                  aria-expanded={avatarOpen}
                  aria-haspopup="true"
                  aria-label="M? menu tài kho?n qu?n tr?"
                >
                  <AppImage
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    width={36}
                    height={36}
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-xl object-cover"
                  />
                </button>

                <AnimatePresence>
                  {avatarOpen && (
                    <m.div
                      {...panelPreset}
                      className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-card"
                    >
                      <div className="rounded-2xl border border-border bg-background p-3">
                        <p className="text-caption font-bold text-foreground">{currentUser.name}</p>
                        <p className="truncate text-caption text-muted-foreground mt-0.5">{currentUser.email}</p>
                      </div>
                      <div className="mt-2 space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAvatarOpen(false);
                            router.push("/");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-caption font-bold text-foreground transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                        >
                          <Globe2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                          V? trang ch?
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAvatarOpen(false);
                            handleLogout?.();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-caption font-bold text-destructive transition hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          Ðang xu?t
                        </button>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-background p-6 lg:p-6">
          <div className="space-y-6">
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {adminDashboardSummaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <m.article
                  key={card.label}
                  {...slidePreset}
                  className={`rounded-3xl border border-border p-5 shadow-card transition hover:-translate-y-0.5 hover:border-primary/20 ${card.tone}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        {card.label}
                      </p>
                      <p className="mt-4 text-h2 font-bold tracking-title">
                        {card.value}
                      </p>
                      <p className="mt-2 text-body-sm text-muted-foreground">{card.helper}</p>
                    </div>
                    <div className={`rounded-2xl p-3 ${card.iconTone}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>
                </m.article>
              );
            })}
          </section>

          <section className="rounded-4xl border border-border bg-card p-5 shadow-card md:p-6">
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <m.div
                  key="overview"
                  {...slidePreset}
                  className="space-y-6"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                              {adminOverviewText.funnelLabel}
                      </p>
                      <h3 className="mt-2 text-h3 font-bold tracking-title text-foreground">
                        {adminOverviewText.overviewTitle}
                      </h3>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-border bg-primary-soft px-3 py-1.5 text-caption font-semibold text-primary">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {pendingScholars.length === 0 ? adminOverviewText.queueClear : adminOverviewText.queueNeedsReview(pendingScholars.length)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:gap-6">
                    <div className="space-y-6 xl:col-span-7">
                      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                              {adminOverviewText.funnelLabel}
                            </p>
                            <p className="hidden">
                              Ph?u xác minh
                            </p>
                            <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                              {adminOverviewText.funnelTitle}
                            </h4>
                          </div>
                          <Activity className="h-5 w-5 text-primary" aria-hidden="true" />
                        </div>
                        <div className="mt-5 space-y-3">
                          <div className="h-3 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${verificationRate}%` }} />
                          </div>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            <div className="rounded-2xl border border-border bg-primary-soft/35 p-4">
                              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">{adminOverviewText.funnelVerified}</p>
                              <p className="mt-2 text-h3 font-bold text-foreground">{verifiedScholars.length}</p>
                            </div>
                            <div className="rounded-2xl border border-border bg-card p-4">
                              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">{adminOverviewText.funnelPending}</p>
                              <p className="mt-2 text-h3 font-bold text-foreground">{pendingScholars.length}</p>
                            </div>
                            <div className="rounded-2xl border border-border bg-card p-4">
                              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">{adminOverviewText.funnelStandard}</p>
                              <p className="mt-2 text-h3 font-bold text-foreground">{scholars.length - verifiedScholars.length}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                              {adminOverviewText.reviewQueueLabel}
                            </p>
                            <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                              {adminOverviewText.reviewQueueTitle}
                            </h4>
                          </div>
                          <IdCard className="h-5 w-5 text-primary" aria-hidden="true" />
                        </div>
                        <div className="mt-5 space-y-3">
                          {pendingScholars.slice(0, 4).map((scholar) => (
                            <div key={scholar.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-primary-soft/25 p-4 md:flex-row md:items-center md:justify-between">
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
                                  <p className="font-semibold text-foreground">{scholar.name}</p>
                                  <p className="text-body-sm text-muted-foreground">{scholar.school}</p>
                                  <p className="text-caption text-muted-foreground">{scholar.email}</p>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {scholar.emailScreenshot && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedScreenshot(scholar.emailScreenshot ?? null)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-caption font-semibold text-muted-foreground transition-colors hover:bg-primary-soft/60"
                                  >
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    {adminOverviewText.reviewProof}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openScholarActionDialog(scholar, "approve")}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-caption font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  {adminOverviewText.approve}
                                </button>
                              </div>
                            </div>
                          ))}

                          {pendingScholars.length === 0 && (
                            <div className="rounded-2xl border border-dashed border-border bg-primary-soft/60 p-6 text-center">
                              <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
                              <h5 className="mt-4 text-body-lg font-bold text-foreground">{adminOverviewText.reviewEmptyTitle}</h5>
                              <p className="mt-2 text-body-sm text-muted-foreground">
                                {adminOverviewText.reviewEmptyDescription}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6 xl:col-span-5">
                      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                              {adminOverviewText.provinceCoverageLabel}
                            </p>
                            <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                              {adminOverviewText.provinceCoverageTitle}
                            </h4>
                          </div>
                          <Globe2 className="h-5 w-5 text-primary" aria-hidden="true" />
                        </div>
                        <div className="mt-5 space-y-4">
                          {provinceBreakdown.map((item) => {
                            const percentage = scholars.length > 0 ? (item.count / scholars.length) * 100 : 0;
                            return (
                              <div key={item.province} className="space-y-2">
                                <div className="flex items-center justify-between text-body-sm">
                                  <span className="font-semibold text-foreground">{item.province}</span>
                                  <span className="text-muted-foreground">{item.count} {adminOverviewText.scholarsUnit}</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                  <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                              {adminOverviewText.eventLabel}
                            </p>
                            <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                              {adminOverviewText.eventTitle}
                            </h4>
                          </div>
                          <TrendingUp className="h-5 w-5 text-primary" aria-hidden="true" />
                        </div>
                        <div className="mt-5 space-y-3">
                          {events.slice(0, 4).map((event) => (
                            <div key={event.id} className="rounded-2xl border border-border bg-primary-soft/25 p-4">
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <p className="font-semibold text-foreground">{event.name}</p>
                                  <p className="mt-1 text-caption text-muted-foreground">{event.location}</p>
                                </div>
                                <span className={`rounded-full px-2.5 py-1 text-caption font-bold uppercase tracking-eyebrow ${
                                  event.status === "registering"
                                    ? "bg-primary-soft text-primary"
                                    : event.status === "upcoming"
                                      ? "bg-warning/10 text-warning"
                                      : "bg-muted text-muted-foreground"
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
                </m.div>
              )}

              {activeTab === "verification" && (
                <m.div
                  key="verification"
                  {...slidePreset}
                  className="space-y-6"
                >
                  <div>
                    <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                      Quy trình xác minh
                    </p>
                    <h3 className="mt-2 text-h3 font-bold tracking-title text-foreground">
                      Rà soát minh ch?ng h?c b?ng dã g?i
                    </h3>
                    <p className="mt-2 max-w-3xl text-body-sm leading-relaxed text-muted-foreground">
                      Các h? so này dã t?i minh ch?ng email h?c b?ng và dang ch? xác nh?n th? công tru?c khi du?c c?p huy hi?u Tinh Hoa chính th?c.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {pendingScholars.map((scholar) => (
                      <article key={scholar.id} className="rounded-3xl border border-border bg-card p-5 shadow-sm">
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
                                <h4 className="text-body-lg font-bold text-foreground">{scholar.name}</h4>
                                <span className="rounded-full border border-destructive/25 bg-destructive/10 px-2.5 py-1 text-caption font-bold uppercase tracking-eyebrow text-destructive">
                            Ch? duy?t
                                </span>
                              </div>
                              <p className="mt-1 text-body-sm text-muted-foreground">{scholar.school}</p>
                              <p className="mt-1 text-caption text-muted-foreground">{scholar.email} | {scholar.province}</p>
                              <p className="mt-3 text-body-sm leading-relaxed text-muted-foreground">
                                Ngành d?nh hu?ng: <span className="font-semibold text-foreground">{scholar.desiredMajor}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 xl:justify-end">
                            {scholar.emailScreenshot && (
                              <button
                                type="button"
                                onClick={() => setSelectedScreenshot(scholar.emailScreenshot ?? null)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-body-sm font-semibold text-muted-foreground transition-colors hover:bg-primary-soft/60"
                              >
                                <Eye className="h-4 w-4" />
                              M? minh ch?ng
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openScholarActionDialog(scholar, "approve")}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-body-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
                            >
                              <Check className="h-4 w-4" />
                              C?p huy hi?u
                            </button>
                            <button
                              type="button"
                              onClick={() => openScholarActionDialog(scholar, "reject")}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-destructive/10 px-4 py-2.5 text-body-sm font-bold text-destructive transition-colors hover:bg-destructive/10"
                            >
                              <X className="h-4 w-4" />
                              T? ch?i
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}

                    {pendingScholars.length === 0 && (
                      <div className="rounded-3xl border border-dashed border-border bg-primary-soft/50 p-12 text-center">
                        <ShieldCheck className="mx-auto h-12 w-12 text-primary" />
                            <h4 className="mt-4 text-h4 font-bold text-foreground">Không có h? so ch? xác minh</h4>
                        <p className="mt-2 text-body-sm text-muted-foreground">
                          Hàng d?i qu?n tr? dã du?c x? lý xong ? th?i di?m hi?n t?i.
                        </p>
                      </div>
                    )}
                  </div>
                </m.div>
              )}
              {activeTab === "scholars" && (
                <m.div
                  key="scholars"
                  {...slidePreset}
                  className="space-y-6"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        Danh m?c h?c gi?
                      </p>
                      <h3 className="mt-2 text-h3 font-bold tracking-title text-foreground">
                        Qu?n lý thành viên c?ng d?ng
                      </h3>
                      <p className="mt-2 max-w-3xl text-body-sm leading-relaxed text-muted-foreground">
                        Tìm ki?m, phân nhóm, rà soát và thao tác trên h? so h?c gi? t? m?t không gian làm vi?c duy nh?t.
                      </p>
                    </div>
                    <div className="rounded-full border border-border bg-card px-3 py-1.5 text-caption font-semibold text-muted-foreground">
                      {scholarDirectory.length} hi?n th? trên t?ng {scholars.length}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-4">
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        H?c gi? dang hi?n th?
                      </p>
                      <p className="mt-3 text-h2 font-bold tracking-title text-foreground">
                        {scholarDirectory.length}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        Ðã xác minh trong b? l?c
                      </p>
                      <p className="mt-3 text-h2 font-bold tracking-title text-foreground">
                        {visibleVerifiedScholarCount}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        Ch? duy?t trong b? l?c
                      </p>
                      <p className="mt-3 text-h2 font-bold tracking-title text-foreground">
                        {visiblePendingScholarCount}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm md:col-span-3 xl:col-span-1">
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        Minh ch?ng dã t?i lên
                      </p>
                      <p className="mt-3 text-h2 font-bold tracking-title text-foreground">
                        {visibleProofCount}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 xl:gap-6">
                    <div className="space-y-6 xl:col-span-7">
                      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
                        <div className="flex items-start gap-3">
                          <SlidersHorizontal className="mt-0.5 h-5 w-5 text-primary" />
                          <div>
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        B? l?c qu?n tr?
                            </p>
                            <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                              Thu h?p danh m?c h?c gi?
                            </h4>
                          </div>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
                          <div className="space-y-1.5 lg:col-span-3">
                            <label className="text-body-sm font-semibold text-foreground">
                              Tìm h?c gi?
                            </label>
                            <div className="relative">
                              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                              <Input
                                type="text"
                                value={scholarSearchQuery}
                                onChange={(event) => setScholarSearchQuery(event.target.value)}
                                placeholder="Tên, email, tru?ng, ngành ho?c t?nh/thành"
                                className="border-border bg-card pl-10"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-body-sm font-semibold text-foreground">
                              Tr?ng thái
                            </label>
                            <NativeSelect
                              value={scholarStatusFilter}
                              onChange={(event) => setScholarStatusFilter(event.target.value as ScholarStatusFilter)}
                              className="border-border bg-card"
                            >
                              <option value="ALL">T?t c? tr?ng thái</option>
                              <option value="VERIFIED">Ðã xác minh</option>
                              <option value="PENDING">Ch? duy?t</option>
                              <option value="STANDARD">Thành viên thu?ng</option>
                            </NativeSelect>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-body-sm font-semibold text-foreground">
                              T?nh/thành
                            </label>
                            <NativeSelect
                              value={scholarProvinceFilter}
                              onChange={(event) => setScholarProvinceFilter(event.target.value)}
                              className="border-border bg-card"
                            >
                              {uniqueScholarProvinces.map((province) => (
                                <option key={province} value={province}>
                                  {province}
                                </option>
                              ))}
                            </NativeSelect>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-body-sm font-semibold text-foreground">
                              Ð?t l?i b? l?c
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setScholarSearchQuery("");
                                setScholarStatusFilter("ALL");
                                setScholarProvinceFilter("T?t c?");
                              }}
                              className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-body-sm font-semibold text-muted-foreground transition-colors hover:bg-primary-soft/60"
                            >
                              Xóa b? l?c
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
                              className={`w-full rounded-3xl border p-5 text-left transition-all ${
                                isSelected
                                  ? "border-primary/20 bg-primary-soft shadow-sm"
                                  : "border-border bg-card hover:border-primary/20 hover:bg-primary-soft/35"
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
                                      <h4 className="text-body-lg font-bold text-foreground">{scholar.name}</h4>
                                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-caption font-bold uppercase tracking-eyebrow ${status.tone}`}>
                                        {status.label}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-body-sm text-muted-foreground">{scholar.school}</p>
                                    <div className="mt-3 flex flex-wrap gap-2 text-caption">
                                      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-semibold text-muted-foreground">
                                        <Mail className="h-3.5 w-3.5" />
                                        {scholar.email}
                                      </span>
                                      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-semibold text-muted-foreground">
                                        <Globe2 className="h-3.5 w-3.5" />
                                        {scholar.province}
                                      </span>
                                      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-semibold text-muted-foreground">
                                        <GraduationCap className="h-3.5 w-3.5" />
                                        {scholar.desiredMajor}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-3 py-1.5 text-caption font-semibold text-primary">
                                    <Network className="h-3.5 w-3.5" />
                                    {scholar.connections.length} k?t n?i
                                  </span>
                                  {scholar.emailScreenshot && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1.5 text-caption font-semibold text-destructive">
                                      <Eye className="h-3.5 w-3.5" />
                                      Ðã t?i minh ch?ng
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}

                        {scholarDirectory.length === 0 && (
                          <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
                            <Users className="mx-auto h-12 w-12 text-border" />
                            <h4 className="mt-4 text-h4 font-bold text-foreground">Không có h?c gi? phù h?p v?i b? l?c này</h4>
                            <p className="mt-2 text-body-sm text-muted-foreground">
                              Hãy n?i r?ng tìm ki?m ho?c b? l?c d? xem thêm h? so.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-6 xl:col-span-5">
                      {selectedScholar ? (
                        <div className="rounded-3xl border border-border bg-card p-5 shadow-sm xl:sticky xl:top-24">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                                Không gian h?c gi?
                              </p>
                              <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                                {selectedScholar.name}
                              </h4>
                              <p className="mt-1 text-body-sm text-muted-foreground">{selectedScholar.school}</p>
                            </div>
                            <AppImage
                              src={selectedScholar.avatar}
                              alt={selectedScholar.name}
                              width={64}
                              height={64}
                              referrerPolicy="no-referrer"
                              className="h-16 w-16 rounded-xl object-cover"
                            />
                          </div>

                          <div className="mt-5 flex flex-wrap gap-2">
                            <span className={`inline-flex rounded-full border px-2.5 py-1 text-caption font-bold uppercase tracking-eyebrow ${getScholarHealthLabel(selectedScholar).tone}`}>
                              {getScholarHealthLabel(selectedScholar).label}
                            </span>
                            <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-caption font-semibold text-muted-foreground">
                              ID {selectedScholar.id}
                            </span>
                          </div>

                          <div className="mt-6 space-y-4">
                            <div className="rounded-2xl border border-border bg-primary-soft/35 p-4">
                              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Liên h?</p>
                              <p className="mt-2 text-body-sm font-semibold text-foreground">{selectedScholar.email}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="rounded-2xl border border-border bg-card p-4">
                                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">T?nh/thành</p>
                                <p className="mt-2 text-body-sm font-semibold text-foreground">{selectedScholar.province}</p>
                              </div>
                              <div className="rounded-2xl border border-border bg-card p-4">
                                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">K?t n?i</p>
                                <p className="mt-2 text-body-sm font-semibold text-foreground">{selectedScholar.connections.length}</p>
                              </div>
                            </div>
                            <div className="rounded-2xl border border-border bg-card p-4">
                              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Ð?nh hu?ng h?c t?p</p>
                              <p className="mt-2 text-body-sm font-semibold text-foreground">{selectedScholar.desiredMajor}</p>
                              <p className="mt-1 text-body-sm text-muted-foreground">{selectedScholar.interestField}</p>
                            </div>
                            <div className="rounded-2xl border border-border bg-card p-4">
                              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Gi?i thi?u</p>
                              <p className="mt-2 text-body-sm leading-relaxed text-muted-foreground">{selectedScholar.intro}</p>
                            </div>
                            <div className="rounded-2xl border border-border bg-card p-4">
                              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Ð?nh hu?ng</p>
                              <p className="mt-2 text-body-sm leading-relaxed text-muted-foreground">{selectedScholar.direction}</p>
                            </div>
                          </div>

                          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {selectedScholar.emailScreenshot && (
                              <button
                                type="button"
                                onClick={() => setSelectedScreenshot(selectedScholar.emailScreenshot ?? null)}
                                className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-2xl border border-border bg-card px-4 py-3 text-body-sm font-semibold text-muted-foreground transition-colors hover:bg-primary-soft/60"
                              >
                                <Eye className="h-4 w-4" />
                                M? minh ch?ng h?c b?ng
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openScholarActionDialog(selectedScholar, selectedScholar.badge ? "reject" : "approve")}
                              className={`sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-body-sm font-bold transition-colors ${getScholarManagementActionTone(selectedScholar)}`}
                            >
                              <Check className="h-4 w-4" />
                              {getScholarManagementActionLabel(selectedScholar)}
                            </button>
                            {selectedScholar.emailScreenshot && !selectedScholar.badge && (
                              <button
                                type="button"
                                onClick={() => openScholarActionDialog(selectedScholar, "reject")}
                                className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-destructive/10 px-4 py-3 text-body-sm font-bold text-destructive transition-colors hover:bg-destructive/10"
                              >
                                <X className="h-4 w-4" />
                                T? ch?i yêu c?u xác minh
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center xl:sticky xl:top-24">
                          <IdCard className="mx-auto h-12 w-12 text-border" />
                          <h4 className="mt-4 text-h4 font-bold text-foreground">Ch?n m?t h? so h?c gi?</h4>
                          <p className="mt-2 text-body-sm text-muted-foreground">
                            Ch?n m?t h?c gi? t? danh m?c b? l?c d? xem s?c kh?e h? so và th?c hi?n thao tác.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </m.div>
              )}

              {activeTab === "events" && (
                <m.div
                  key="events"
                  {...slidePreset}
                  className="space-y-6"
                >
                  <AdminEventApiPage />
                </m.div>
              )}

              {activeTab === "export" && (
                <m.div
                  key="export"
                  {...slidePreset}
                  className="space-y-6"
                >
                  <ExportManagementPanel scholars={scholars} pins={pins} />
                </m.div>
              )}

              {activeTab === "cycles" && (
                <m.div
                  key="cycles"
                  {...slidePreset}
                  className="space-y-6"
                >
                  <CycleManagementPanel cycles={cycles} onAdvanceCycle={onAdvanceCycle} actionPending={cycleMutationPending} />
                </m.div>
              )}

              {activeTab === "islands" && (
                <m.div
                  key="islands"
                  {...slidePreset}
                  className="space-y-6"
                >
                  <IslandManagementPanel islands={islands} />
                </m.div>
              )}

              {activeTab === "pins" && (
                <m.div
                  key="pins"
                  {...slidePreset}
                  className="space-y-6"
                >
                  <PinModerationPanel pins={pins} onApprovePin={onApprovePin} onRejectPin={onRejectPin} actionPending={pinMutationPending} />
                </m.div>
              )}

              {activeTab === "insights" && (
                <m.div
                  key="insights"
                  {...slidePreset}
                  className="space-y-6"
                >
                  <div>
                    <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                      B?ng phân tích
                    </p>
                    <h3 className="mt-2 text-h3 font-bold tracking-title text-foreground">
                      Phân b? và xu hu?ng h? sinh thái
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 xl:gap-6">
                    <div className="space-y-6 xl:col-span-7">
                      <div className="rounded-3xl border border-border p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                              M?t d? theo t?nh/thành
                            </p>
                            <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                              Noi h?c gi? t?p trung nhi?u nh?t
                            </h4>
                          </div>
                          <BarChart3 className="h-5 w-5 text-info" />
                        </div>
                        <div className="mt-5 space-y-4">
                          {provinceBreakdown.map((item) => {
                            const percentage = scholars.length > 0 ? (item.count / scholars.length) * 100 : 0;
                            return (
                              <div key={item.province} className="space-y-2">
                                <div className="flex items-center justify-between text-body-sm">
                                  <span className="font-semibold text-foreground">{item.province}</span>
                                  <span className="text-muted-foreground">{item.count} h?c gi?</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                  <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                              C?m h?c thu?t
                            </p>
                            <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                              Các ngành du?c quan tâm nhi?u nh?t
                            </h4>
                          </div>
                          <TrendingUp className="h-5 w-5 text-primary" />
                        </div>
                        <div className="mt-5 space-y-4">
                          {majorBreakdown.map((item) => {
                            const percentage = scholars.length > 0 ? (item.count / scholars.length) * 100 : 0;
                            return (
                              <div key={item.major} className="space-y-2">
                                <div className="flex items-center justify-between gap-4 text-body-sm">
                                  <span className="font-semibold text-foreground">{item.major}</span>
                                  <span className="text-muted-foreground">{item.count}</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                  <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6 xl:col-span-5">
                      <div className="rounded-3xl border border-border bg-surface-gradient p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                              S?c kh?e c?ng d?ng
                            </p>
                            <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                              Ch? s? di?u hành c?p cao
                            </h4>
                          </div>
                          <ShieldCheck className="h-5 w-5 text-primary" />
                        </div>
                        <div className="mt-5 grid grid-cols-1 gap-3">
                          <div className="rounded-2xl border border-border bg-card p-4">
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">T? l? xác minh</p>
                            <p className="mt-2 text-h3 font-bold text-foreground">{toPercent(verificationRate)}</p>
                          </div>
                          <div className="rounded-2xl border border-border bg-card p-4">
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">K?t n?i trung bình</p>
                            <p className="mt-2 text-h3 font-bold text-foreground">{averageConnections}</p>
                          </div>
                          <div className="rounded-2xl border border-border bg-card p-4">
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Áp l?c ch? duy?t</p>
                            <p className="mt-2 text-h3 font-bold text-foreground">{pendingScholars.length}</p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                              H? so g?n dây
                            </p>
                            <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">
                              Nh?ng h? so h?c gi? m?i nh?t trong h? th?ng
                            </h4>
                          </div>
                          <Users className="h-5 w-5 text-primary" />
                        </div>
                        <div className="mt-5 space-y-3">
                          {recentScholars.map((scholar) => (
                            <div key={scholar.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3">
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
                                  <p className="text-body-sm font-semibold text-foreground">{scholar.name}</p>
                                  <p className="text-caption text-muted-foreground">{scholar.province}</p>
                                </div>
                              </div>
                              {scholar.badge ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2.5 py-1 text-caption font-bold uppercase tracking-eyebrow text-warning">
                                  <Star className="h-3 w-3 fill-warning text-warning" />
                                  Ðã xác minh
                                </span>
                              ) : (
                                <span className="text-caption font-semibold text-muted-foreground">Thành viên thu?ng</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </section>
        </div>
        </main>
      </div>
      <AdminConfirmReasonDialog
        open={Boolean(scholarAction)}
        onOpenChange={(open) => {
          if (!open) {
            setScholarAction(null);
          }
        }}
        title={scholarAction?.action === "approve" ? "C?p huy hi?u xác minh" : "T? ch?i ho?c g? huy hi?u"}
        description={
          scholarAction
            ? scholarAction.action === "approve"
              ? `B?n dang c?p huy hi?u xác minh cho ${scholarAction.scholar.name}.`
              : `B?n dang t? ch?i/g? huy hi?u c?a ${scholarAction.scholar.name}.`
            : "Xác nh?n thao tác h?c gi?."
        }
        confirmLabel={scholarAction?.action === "approve" ? "C?p huy hi?u" : "Xác nh?n t? ch?i"}
        destructive={scholarAction?.action === "reject"}
        reasonRequired={scholarAction?.action === "reject"}
        reasonLabel="Lý do ki?m duy?t"
        reasonPlaceholder="Ví d?: Minh ch?ng chua h?p l? ho?c c?n b? sung thông tin..."
        reasonHelper="Lý do h? tr? admin rà soát thao tác; API hi?n t?i ch? nh?n quy?t d?nh phê duy?t/t? ch?i."
        onConfirm={handleConfirmScholarAction}
      />
      <Dialog open={Boolean(selectedScreenshot)} onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setSelectedScreenshot(null);
        }
      }}>
        {selectedScreenshot && (
          <AppDialogContent showCloseButton={false} size="lg">
          <m.div
            {...fadePreset}
            className="overflow-hidden"
          >
            <m.div
              {...panelPreset}
              className="relative overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setSelectedScreenshot(null)}
                aria-label="Ðóng trình xem minh ch?ng"
                title="Ðóng trình xem minh ch?ng"
                className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-card/90 text-muted-foreground shadow-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/30"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="border-b border-border px-6 py-5">
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                  Trình xem minh ch?ng xác minh
                </p>
                <DialogTitle className="mt-2 text-h4 font-bold tracking-title text-foreground">
                  ?nh ch?p email h?c b?ng dã g?i
                </DialogTitle>
              </div>
              <div className="bg-card p-5">
                <AppImage
                  src={selectedScreenshot}
                  alt="Minh ch?ng email h?c b?ng"
                  width={1200}
                  height={800}
                  className="max-h-[70vh] w-full rounded-2xl border border-border bg-card object-contain"
                />
              </div>
            </m.div>
          </m.div>
          </AppDialogContent>
        )}
      </Dialog>
    </div>
  );
}

export const AdminPanel = memo(AdminPanelBase);
