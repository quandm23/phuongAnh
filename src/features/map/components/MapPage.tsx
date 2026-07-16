"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { m, AnimatePresence, useReducedMotion } from "motion/react";
import { Share2, MapPin, Star, GraduationCap, Compass, HelpCircle, Heart, PlusCircle, X, QrCode, Sparkles, Users, Network, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { AppDialogContent } from "@/shared/components/AppDialog";
import { AppImage } from "@/shared/components/AppImage";
import {
  fadePreset,
  motionDuration,
  motionEase,
  panelPreset,
  revealTransition,
  scalePreset,
  slidePreset,
  staggerContainerVariants,
  staggerItemVariants,
  withMotionDelay,
} from "@/lib/motion";
import type { MapCycle, MapIsland, MapProvince, PinDraft, Scholar } from "@/types/app";
import { IslandComponent } from "@/features/map/components/IslandComponent";
import { MapSearch } from "@/features/map/components/MapSearch";

interface MapPageProps {
  scholars: Scholar[];
  provinces?: MapProvince[];
  islands?: MapIsland[];
  cycles?: MapCycle[];
  isLoading?: boolean;
  errorMessage?: string | null;
  onCreatePin?: (draft: PinDraft) => Promise<unknown>;
  onLoadMore?: () => void;
  currentUser: Scholar | null;
  onSelectScholar?: (scholar: Scholar) => void;
}

const PROVINCES_COORDINATES: Record<string, { x: number; y: number }> = {
  "Hà Giang": { x: 150, y: 70 },
  "Lào Cai": { x: 120, y: 90 },
  "Lai Châu": { x: 80, y: 100 },
  "L?ng Son": { x: 230, y: 110 },
  "Qu?ng Ninh": { x: 230, y: 135 },
  "Hà N?i": { x: 180, y: 140 },
  "H?i Phòng": { x: 210, y: 145 },
  "Thanh Hóa": { x: 160, y: 200 },
  "Ngh? An": { x: 140, y: 230 },
  "Hà Tinh": { x: 150, y: 260 },
  "Qu?ng Bình": { x: 170, y: 290 },
  "Qu?ng Tr?": { x: 190, y: 310 },
  "Th?a Thiên Hu?": { x: 210, y: 330 },
  "Ðà N?ng": { x: 230, y: 340 },
  "Qu?ng Nam": { x: 240, y: 370 },
  "Qu?ng Ngãi": { x: 260, y: 395 },
  "Gia Lai": { x: 250, y: 440 },
  "Bình Ð?nh": { x: 280, y: 425 },
  "Phú Yên": { x: 290, y: 460 },
  "Ð?k L?k": { x: 260, y: 480 },
  "Khánh Hòa": { x: 300, y: 490 },
  "Ninh Thu?n": { x: 295, y: 520 },
  "Lâm Ð?ng": { x: 270, y: 520 },
  "Bình Phu?c": { x: 210, y: 530 },
  "Tây Ninh": { x: 190, y: 545 },
  "Bình Duong": { x: 205, y: 550 },
  "Ð?ng Nai": { x: 225, y: 560 },
  "TP. H? Chí Minh": { x: 200, y: 565 },
  "Bà R?a - Vung Tàu": { x: 220, y: 585 },
  "Long An": { x: 185, y: 575 },
  "Ð?ng Tháp": { x: 165, y: 575 },
  "An Giang": { x: 145, y: 580 },
  "C?n Tho": { x: 155, y: 595 },
  "Vinh Long": { x: 165, y: 590 },
  "B?n Tre": { x: 180, y: 595 },
  "Trà Vinh": { x: 170, y: 605 },
  "Kiên Giang": { x: 130, y: 595 },
  "H?u Giang": { x: 145, y: 605 },
  "Sóc Trang": { x: 160, y: 615 },
  "B?c Liêu": { x: 140, y: 625 },
  "Cà Mau": { x: 120, y: 640 },
};

const MAX_PIN_NOTE_LENGTH = 150;
const blueButtonClass = "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active";
const blueFocusClass = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/70";

export function MapPage({
  scholars,
  provinces = [],
  islands = [],
  cycles = [],
  isLoading = false,
  errorMessage,
  onCreatePin,
  onLoadMore,
  currentUser,
  onSelectScholar,
}: MapPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProvince, setSelectedProvince] = useState<string>("T?t c?");
  const [selectedMajor, setSelectedMajor] = useState<string>("T?t c?");
  const [activeScholar, setActiveScholar] = useState<Scholar | null>(null);
  const [selectedIslandId, setSelectedIslandId] = useState<string>("");
  const [showConnections, setShowConnections] = useState(true);
  const [showAddPinDialog, setShowAddPinDialog] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [showShareQR, setShowShareQR] = useState<string | null>(null);
  const [focusedScholarId, setFocusedScholarId] = useState<string | null>(null);
  const [mapZoom, setMapZoom] = useState(1);
  const shouldReduceMotion = useReducedMotion();

  const [formName, setFormName] = useState("");
  const [formProvince, setFormProvince] = useState("Hà N?i");
  const [formSchool, setFormSchool] = useState("");
  const [formMajor, setFormMajor] = useState("");
  const [formInterest, setFormInterest] = useState("");
  const [formIntro, setFormIntro] = useState("");
  const [pinNoteError, setPinNoteError] = useState<string | null>(null);
  const [formEmail, setFormEmail] = useState("");
  const [isSubmittingPin, setIsSubmittingPin] = useState(false);
  const pinNoteRef = useRef<HTMLTextAreaElement | null>(null);

  const uniqueProvinces = useMemo(
    () => [
      "T?t c?",
      ...Array.from(new Set(scholars.map((s) => s.province))),
    ],
    [scholars],
  );
  const uniqueMajors = useMemo(
    () => [
      "T?t c?",
      ...Array.from(new Set([...islands.map((island) => island.name), ...scholars.map((s) => s.desiredMajor)])),
    ],
    [islands, scholars],
  );

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const filteredScholars = useMemo(
    () =>
      scholars.filter((scholar) => {
        const matchesSearch =
          !normalizedSearchQuery ||
          scholar.name.toLowerCase().includes(normalizedSearchQuery) ||
          scholar.school.toLowerCase().includes(normalizedSearchQuery) ||
          scholar.interestField.toLowerCase().includes(normalizedSearchQuery);
        const matchesProvince =
          selectedProvince === "T?t c?" || scholar.province === selectedProvince;
        const matchesMajor =
          selectedMajor === "T?t c?" || scholar.desiredMajor === selectedMajor;
        return matchesSearch && matchesProvince && matchesMajor;
      }),
    [normalizedSearchQuery, scholars, selectedMajor, selectedProvince],
  );

  const filteredProvinceCount = useMemo(
    () => new Set(filteredScholars.map((scholar) => scholar.province)).size,
    [filteredScholars],
  );
  const verifiedCount = useMemo(
    () => scholars.filter((scholar) => scholar.badge).length,
    [scholars],
  );
  const islandExperience = useMemo(() => islands.slice(0, 6), [islands]);
  const selectedIsland = useMemo(
    () => islandExperience.find((island) => island.id === selectedIslandId) ?? null,
    [islandExperience, selectedIslandId],
  );
  const scholarCountByIslandName = useMemo(() => {
    const counts = new Map<string, number>();
    scholars.forEach((scholar) => {
      counts.set(scholar.desiredMajor, (counts.get(scholar.desiredMajor) ?? 0) + 1);
    });
    return counts;
  }, [scholars]);
  const canSubmitPin =
    Boolean(selectedIsland) &&
    formIntro.trim().length > 0 &&
    formIntro.length <= MAX_PIN_NOTE_LENGTH &&
    !isSubmittingPin;
  const selectedIslandScholars = useMemo(
    () =>
      selectedIsland
        ? scholars.filter((scholar) => scholar.desiredMajor === selectedIsland.name)
        : [],
    [scholars, selectedIsland],
  );
  const recentIslandPin = selectedIslandScholars[0] ?? null;
  const heroStats = useMemo(
    () => [
      {
        icon: Users,
        label: "T?ng s? h?c gi?",
        value: scholars.length,
        tone: "bg-card text-foreground",
      },
      {
        icon: Star,
        label: "Ðã xác minh",
        value: verifiedCount,
        tone: "bg-secondary-soft text-primary",
      },
      {
        icon: Network,
        label: "T?nh/thành",
        value: filteredProvinceCount,
        tone: "bg-primary-soft text-primary",
      },
    ],
    [filteredProvinceCount, scholars.length, verifiedCount],
  );
  const pinSubmitBlockReason = !selectedIsland
    ? "Vui lòng ch?n m?t d?o tru?c khi xác nh?n ghim"
    : !formIntro.trim()
      ? "Vui lòng nh?p ghi chú ghim tru?c khi xác nh?n"
      : undefined;

  useEffect(() => {
    const textarea = pinNoteRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [formIntro, showAddPinDialog]);

  const connectionLines = useMemo(() => {
    const scholarById = new Map(scholars.map((scholar) => [scholar.id, scholar]));
    const processedPairs = new Set<string>();
    const lines: Array<{
      from: { x: number; y: number };
      to: { x: number; y: number };
      fromId: string;
      toId: string;
    }> = [];

    scholars.forEach((scholar) => {
      const scholarCoords = PROVINCES_COORDINATES[scholar.province];
      if (!scholarCoords) {
        return;
      }

      scholar.connections.forEach((connectionId) => {
        const connection = scholarById.get(connectionId);
        const connectionCoords = connection ? PROVINCES_COORDINATES[connection.province] : null;

        if (!connection || !connectionCoords) {
          return;
        }

        const pairKey = [scholar.id, connection.id].sort().join("-");
        if (processedPairs.has(pairKey)) {
          return;
        }

        processedPairs.add(pairKey);
        lines.push({
          from: scholarCoords,
          to: connectionCoords,
          fromId: scholar.id,
          toId: connection.id,
        });
      });
    });

    return lines;
  }, [scholars]);

  const handleShareProfile = useCallback((scholar: Scholar, e: MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/scholar/${scholar.id}`;
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  }, []);

  const handleCreatePin = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert("Vui lòng dang nh?p tru?c khi t?o ghim.");
      return;
    }

    if (!onCreatePin) {
      alert("D?ch v? t?o ghim chua s?n sàng.");
      return;
    }

    const province = provinces.find((item) => item.name === formProvince) ?? provinces[0];
    const island = selectedIsland;
    const cycle = cycles.find((item) => item.status === "ACTIVE") ?? cycles[0];

    if (!province || !island || !cycle) {
      alert("D? li?u t?nh/thành, d?o ho?c khóa chua s?n sàng t? h? th?ng.");
      return;
    }

    if (!formIntro.trim()) {
      setPinNoteError("Vui lòng vi?t ghi chú ng?n cho ghim c?a b?n.");
      pinNoteRef.current?.focus();
      return;
    }

    if (formIntro.length > MAX_PIN_NOTE_LENGTH) {
      setPinNoteError(`Ghi chú không du?c vu?t quá ${MAX_PIN_NOTE_LENGTH} ký t?.`);
      pinNoteRef.current?.focus();
      return;
    }

    setIsSubmittingPin(true);
    try {
      await onCreatePin({
        provinceId: province.id,
        islandId: island.id,
        cycleId: cycle.id,
        note: formIntro.trim(),
        positionX: "50",
        positionY: "50",
      });
      setShowAddPinDialog(false);
      setPinNoteError(null);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không th? t?o ghim lúc này.");
    } finally {
      setIsSubmittingPin(false);
    }

    setFormName("");
    setFormSchool("");
    setFormMajor("");
    setFormInterest("");
    setFormIntro("");
    setPinNoteError(null);
    setFormEmail("");
  }, [currentUser, cycles, formIntro, formProvince, onCreatePin, provinces, selectedIsland]);

  const handleSelectScholar = useCallback((scholar: Scholar) => {
    setActiveScholar(scholar);
    onSelectScholar?.(scholar);
  }, [onSelectScholar]);

  const activateScholarNode = useCallback((scholar: Scholar) => {
    handleSelectScholar(scholar);
  }, [handleSelectScholar]);

  const handleScholarNodeClick = useCallback((scholar: Scholar, event: MouseEvent<SVGGElement>) => {
    event.stopPropagation();
    activateScholarNode(scholar);
  }, [activateScholarNode]);

  const handleScholarNodeKeyDown = useCallback((scholar: Scholar, event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    activateScholarNode(scholar);
  }, [activateScholarNode]);

  const handleSelectIsland = useCallback((island: MapIsland) => {
    setSelectedIslandId(island.id);
    setSelectedMajor(island.name);
  }, []);

  const closePinDialog = useCallback(() => {
    setShowAddPinDialog(false);
    setPinNoteError(null);
  }, []);

  const openPinDialog = useCallback(() => {
    setShowAddPinDialog(true);
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedProvince("T?t c?");
    setSelectedMajor("T?t c?");
    setSelectedIslandId("");
    setShowConnections(true);
  }, []);

  const toggleConnections = useCallback(() => {
    setShowConnections((current) => !current);
  }, []);

  const zoomIn = useCallback(() => {
    setMapZoom((current) => Math.min(1.35, Number((current + 0.1).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setMapZoom((current) => Math.max(0.85, Number((current - 0.1).toFixed(2))));
  }, []);

  const resetZoom = useCallback(() => {
    setMapZoom(1);
  }, []);

  return (
    <div className="mx-auto max-w-[1480px] space-y-8 bg-background px-4 py-8 sm:px-6 lg:px-8" id="tinh_hoa_map_section">
      <m.section {...(shouldReduceMotion ? {} : slidePreset)} className="overflow-hidden rounded-hero border border-border bg-card shadow-card">
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 lg:p-6">
          <div className="space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-primary-soft px-3 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Tinh Hoa Map
            </span>
            <div className="space-y-3">
              <h2 className="max-w-3xl text-h2 font-bold tracking-title text-foreground md:text-display">
                Ch?n d?o, tìm b?n cùng t?n s?, d?t d?u ?n c?a b?n.
              </h2>
              <p className="max-w-2xl text-body-sm leading-7 text-muted-foreground md:text-body">
                Sáu hòn d?o giúp b?n hi?u c?ng d?ng nhanh hon: m?i d?o là m?t nhóm nang lu?ng, m?t cách h?c h?i và m?t noi d? h?c gi? k?t n?i.
              </p>
            </div>
          </div>

          <m.div variants={shouldReduceMotion ? undefined : staggerContainerVariants} initial={shouldReduceMotion ? undefined : "hidden"} animate={shouldReduceMotion ? undefined : "visible"} className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-4">
            {heroStats.map((item) => {
              const Icon = item.icon;
              return (
                <m.div key={item.label} variants={shouldReduceMotion ? undefined : staggerItemVariants} whileHover={shouldReduceMotion ? undefined : { y: -2 }} className={`rounded-2xl border border-border p-4 shadow-card ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                  <p className="mt-6 text-h3 font-bold tracking-title">{item.value}</p>
                  <p className="mt-1 text-body-sm font-semibold text-foreground">
                    {item.label}
                  </p>
                </m.div>
              );
            })}
          </m.div>
        </div>
      </m.section>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-primary-soft" />
          ))}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-5 py-4 text-body-sm font-semibold text-destructive">
          {errorMessage}
        </div>
      )}

      <m.section
        initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.08 }}
        className="overflow-hidden rounded-hero border border-border bg-card p-5 shadow-card md:p-7"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-primary-soft px-3 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              6 hòn d?o
            </span>
            <div>
              <h3 className="text-h3 font-bold tracking-title text-foreground md:text-h1">
                M?i d?o là m?t cách b?n thu?c v? c?ng d?ng
              </h3>
              <p className="mt-3 max-w-2xl text-body-sm leading-relaxed text-muted-foreground md:text-body">
                M?i d?o d?i di?n cho m?t nhóm s? thích và nang lu?ng riêng. Nh?n vào d?o d? l?c c?ng d?ng cùng t?n s?, r?i g?i m?t ghi chú ng?n t?i da 150 ký t?.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card/90 p-4 shadow-card">
            <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
              Ð?o dang ch?n
            </p>
            <p className="mt-2 text-body-lg font-bold text-foreground">
              {selectedIsland?.name ?? "Chua ch?n d?o"}
            </p>
            {!selectedIsland && (
              <p className="mt-1 max-w-[220px] text-caption font-semibold leading-relaxed text-primary">
                Hãy ch?n m?t d?o bên du?i tru?c khi t?o ghim.
              </p>
            )}
            <Button
              type="button"
              disabled={!selectedIsland}
              onClick={openPinDialog}
              className={`mt-4 rounded-xl px-5 font-semibold ${blueButtonClass}`}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Ð?t d?u ?n
            </Button>
          </div>
        </div>

        <m.div
          variants={shouldReduceMotion ? undefined : staggerContainerVariants}
          initial={shouldReduceMotion ? undefined : "hidden"}
          animate={shouldReduceMotion ? undefined : "visible"}
          className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {islandExperience.map((island) => {
            const islandScholarCount = scholarCountByIslandName.get(island.name) ?? 0;
            return (
              <m.div key={island.id} variants={shouldReduceMotion ? undefined : staggerItemVariants}>
                <IslandComponent
                  island={island}
                  scholarCount={islandScholarCount}
                  pinCount={islandScholarCount}
                  isActive={selectedIsland?.id === island.id}
                  onSelect={handleSelectIsland}
                />
              </m.div>
            );
          })}
        </m.div>

        {!isLoading && islandExperience.length === 0 && (
          <div className="mt-6 rounded-3xl border border-dashed border-border bg-secondary-soft px-5 py-4 text-body-sm font-semibold text-primary">
            Chua t?i du?c d? li?u 6 d?o t? h? th?ng. Vui lòng th? l?i sau.
          </div>
        )}

        <AnimatePresence mode="wait">
          {selectedIsland && (
            <m.div
              key={selectedIsland.id}
              {...(shouldReduceMotion ? {} : panelPreset)}
              className="mt-7 overflow-hidden rounded-hero border border-border bg-card shadow-card"
            >
              <div className="grid gap-0 lg:grid-cols-[0.95fr_1.05fr]">
                <div className="relative overflow-hidden bg-primary p-6 text-primary-foreground md:p-6">
                  <div
                    aria-hidden="true"
                    className="absolute -right-14 -top-16 h-44 w-44 rounded-full bg-card/24 blur-3xl"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-20 left-12 h-56 w-56 rounded-full bg-card/16 blur-3xl"
                  />

                  <div className="relative space-y-6">
                    <span className="inline-flex rounded-full bg-card/20 px-3 py-1 text-caption font-bold uppercase tracking-eyebrow backdrop-blur">
                      Ð?o dang khám phá
                    </span>
                    <div>
                      <h4 className="text-h2 font-bold tracking-title md:text-h1">
                        {selectedIsland.name}
                      </h4>
                      <p className="mt-3 max-w-xl text-body-sm font-semibold leading-relaxed text-primary-foreground/90 md:text-body">
                        {selectedIsland.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:max-w-md">
                      <m.div
                        initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={shouldReduceMotion ? undefined : { delay: 0.08 }}
                        className="rounded-2xl border border-card/20 bg-card/18 p-4 backdrop-blur"
                      >
                        <p className="text-caption font-bold uppercase tracking-eyebrow text-primary-foreground/75">
                          H?c gi?
                        </p>
                        <p className="mt-2 text-h2 font-bold">{selectedIslandScholars.length}</p>
                      </m.div>
                      <m.div
                        initial={shouldReduceMotion ? false : { opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={shouldReduceMotion ? undefined : { delay: 0.12 }}
                        className="rounded-2xl border border-card/20 bg-card/18 p-4 backdrop-blur"
                      >
                        <p className="text-caption font-bold uppercase tracking-eyebrow text-primary-foreground/75">
                          Ghim
                        </p>
                        <p className="mt-2 text-h2 font-bold">{selectedIslandScholars.length}</p>
                      </m.div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 p-6 md:p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        Chi ti?t d?o
                      </p>
                      <h5 className="mt-2 text-h3 font-bold tracking-title text-foreground">
                        {recentIslandPin ? "M?t d?u ?n m?i t? c?ng d?ng" : "Chua có ghim nào trên d?o này"}
                      </h5>
                    </div>
                    <span className="inline-flex w-fit rounded-full border border-border bg-secondary-soft px-3 py-1.5 text-caption font-bold text-primary">
                      {selectedIsland.theme}
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-3xl border border-border bg-background p-4">
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        H?c gi? thu?c d?o
                      </p>
                      <p className="mt-3 text-h2 font-bold text-primary">
                        {selectedIslandScholars.length}
                      </p>
                    </div>
                    <div className="rounded-3xl border border-border bg-background p-4">
                      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                        Ghim g?n dây
                      </p>
                      <p className="mt-3 text-h2 font-bold text-primary">
                        {recentIslandPin ? 1 : 0}
                      </p>
                    </div>
                  </div>

                  {recentIslandPin ? (
                    <m.article
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.1 }}
                      className="rounded-3xl border border-border bg-background p-5"
                    >
                      <div className="flex items-start gap-4">
                        <AppImage
                          src={recentIslandPin.avatar}
                          alt={recentIslandPin.name}
                          width={64}
                          height={64}
                          referrerPolicy="no-referrer"
                          className="h-16 w-16 rounded-2xl object-cover ring-4 ring-card"
                        />
                        <div className="min-w-0">
                          <p className="text-body-lg font-bold text-foreground">{recentIslandPin.name}</p>
                          <p className="mt-1 text-caption font-bold tracking-eyebrow text-muted-foreground">
                            {recentIslandPin.province}
                          </p>
                          <p className="mt-3 text-body-sm leading-relaxed text-muted-foreground">
                            &quot;{recentIslandPin.intro}&quot;
                          </p>
                        </div>
                      </div>
                    </m.article>
                  ) : (
                    <m.div
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.1 }}
                      className="rounded-3xl border border-dashed border-border bg-muted p-6 text-body-sm leading-relaxed text-muted-foreground"
                    >
                      Hãy là ngu?i d?u tiên d?t m?t d?u ?n lên {selectedIsland.name}. M?t ghi chú ng?n cung d? d? ngu?i cùng t?n s? tìm th?y b?n.
                    </m.div>
                  )}

                  <div className="flex flex-col gap-3 rounded-3xl border border-border bg-primary-soft p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-body-sm font-semibold leading-relaxed text-primary">
                      S?n sàng d? l?i m?t ghi chú ng?n trên d?o này?
                    </p>
                    <Button
                      type="button"
                      onClick={openPinDialog}
                      className={`h-11 rounded-xl font-semibold sm:px-6 ${blueButtonClass}`}
                    >
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Ð?t d?u ?n
                    </Button>
                  </div>
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </m.section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <aside className="space-y-6 xl:col-span-4">
          <div className="xl:sticky xl:top-24 space-y-6">
            <MapSearch
              currentMemberName={currentUser?.name}
              filteredProvinceCount={filteredProvinceCount}
              filteredScholarCount={filteredScholars.length}
              searchQuery={searchQuery}
              selectedMajor={selectedMajor}
              selectedProvince={selectedProvince}
              showConnections={showConnections}
              uniqueMajors={uniqueMajors}
              uniqueProvinces={uniqueProvinces}
              onMajorChange={setSelectedMajor}
              onOpenAddPin={openPinDialog}
              onProvinceChange={setSelectedProvince}
              onResetFilters={resetFilters}
              onSearchChange={setSearchQuery}
              onToggleConnections={toggleConnections}
            />

            <AnimatePresence mode="wait">
              {activeScholar ? (
                <m.section
                  key={activeScholar.id}
                  {...slidePreset}
                  className="overflow-hidden rounded-4xl border border-border bg-card shadow-card"
                  aria-labelledby="map-scholar-detail-title"
                >
                  <div className="border-b border-border bg-background p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                          Chi ti?t h?c gi?
                        </p>
                        <h3 id="map-scholar-detail-title" className="mt-2 text-h4 font-bold tracking-title text-foreground">
                          {activeScholar.name}
                        </h3>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-secondary-soft px-3 py-1 text-caption font-semibold text-primary">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {activeScholar.province}
                          </span>
                          {activeScholar.badge && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-primary-soft px-3 py-1 text-caption font-bold text-primary">
                              <Star className="h-3.5 w-3.5 fill-primary text-primary" aria-hidden="true" />
                              H?c gi? dã xác minh
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveScholar(null)}
                        aria-label="Ðóng b?ng h?c gi?"
                        title="Ðóng b?ng h?c gi?"
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary ${blueFocusClass}`}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <AppImage
                          src={activeScholar.avatar}
                          alt={activeScholar.name}
                          width={80}
                          height={80}
                          referrerPolicy="no-referrer"
                          className="h-20 w-20 rounded-2xl object-cover shadow-card ring-4 ring-ring/35 ring-offset-2"
                        />
                        {activeScholar.badge && (
                          <div className="absolute -bottom-1 -right-1 rounded-full border-2 border-card bg-primary p-1.5 text-primary-foreground shadow-card">
                            <Star className="h-3 w-3 fill-primary-foreground text-primary-foreground" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                          Tru?ng h?c
                        </p>
                        <p className="text-body-sm text-muted-foreground">{activeScholar.school}</p>
                        <p className="mt-1 text-caption font-mono text-muted-foreground">
                          ID: {activeScholar.id}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 grid gap-4">
                      {[
                        {
                          icon: GraduationCap,
                          color: "bg-secondary-soft text-primary",
                          label: "Ngành h?c mong mu?n",
                          value: activeScholar.desiredMajor,
                        },
                        {
                          icon: Heart,
                          color: "bg-secondary-soft text-primary",
                          label: "Linh v?c quan tâm",
                          value: activeScholar.interestField,
                        },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div key={item.label} className="flex gap-3 rounded-3xl border border-border bg-background p-4">
                            <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div>
                              <h4 className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                                {item.label}
                              </h4>
                              <p className="mt-0.5 text-body-sm font-bold text-foreground">
                                {item.value}
                              </p>
                            </div>
                          </div>
                        );
                      })}

                      <div className="flex gap-3 rounded-3xl border border-border bg-background p-4">
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
                          <Compass className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <h4 className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                            Gi?i thi?u
                          </h4>
                          <p className="mt-1 text-body-sm italic leading-relaxed text-muted-foreground">
                            &quot;{activeScholar.intro}&quot;
                          </p>
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border bg-background p-4">
                        <h4 className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                          Ð?nh hu?ng phát tri?n
                        </h4>
                        <p className="mt-2 text-body-sm font-semibold leading-relaxed text-muted-foreground">
                          {activeScholar.direction}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 flex gap-2 border-t border-border pt-6">
                      <button
                        onClick={(e) => handleShareProfile(activeScholar, e)}
                        className={`flex-1 rounded-2xl bg-primary-soft px-4 py-3 text-body-sm font-bold text-primary transition-colors hover:bg-primary-soft ${blueFocusClass}`}
                      >
                        <span className="flex items-center justify-center gap-1.5">
                          <Share2 className="h-4 w-4" aria-hidden="true" />
                          {copiedUrl ? "Ðã sao chép liên k?t" : "Chia s? h? so"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowShareQR(activeScholar.id)}
                        aria-label={`Hi?n mã QR cho ${activeScholar.name}`}
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary-soft text-primary transition-colors hover:bg-primary-soft ${blueFocusClass}`}
                        title="Hi?n mã QR"
                      >
                        <QrCode className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </m.section>
              ) : (
                <m.section
                  key="empty-detail"
                  {...slidePreset}
                  className="rounded-4xl border border-dashed border-border bg-card p-6 text-center shadow-card"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <MapPin className="h-8 w-8 animate-bounce" />
                  </div>
                  <h3 className="mt-5 text-body-lg font-bold tracking-title text-foreground">
                    Ch?n m?t di?m h?c gi?
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-body-sm leading-relaxed text-muted-foreground">
                    Ch?n m?t di?m sáng b?t k? trên b?n d? d? m? h? so h?c gi? và xem m?ng lu?i c?ng d?ng trong ng? c?nh.
                  </p>
                </m.section>
              )}
            </AnimatePresence>
          </div>
        </aside>

        <section className="space-y-6 xl:col-span-8">
          <div className="overflow-hidden rounded-4xl border border-border bg-card shadow-card">
            <div className="flex flex-col gap-4 border-b border-border px-6 py-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                  Không gian b?n d?
                </p>
                <h3 className="mt-2 text-h3 font-bold tracking-title text-foreground">
                  H?c gi? trên b?n d? Vi?t Nam
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-caption">
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 font-semibold text-muted-foreground">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-primary" />
                  Ði?m h?c gi?
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 font-semibold text-muted-foreground">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-secondary" />
                  Ði?m dã xác minh
                </span>
              </div>
            </div>

            <m.div {...(shouldReduceMotion ? {} : withMotionDelay(slidePreset, 0.08))} className="relative min-h-[720px] overflow-hidden bg-background p-5 md:p-6">
              <m.div {...(shouldReduceMotion ? {} : withMotionDelay(fadePreset, 0.12))} className="absolute inset-0 bg-map-grid opacity-55" />
              <div className="absolute -left-12 top-8 h-56 w-56 rounded-full bg-secondary/14 blur-[120px]" />
              <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-primary/10 blur-[140px]" />

              <m.div variants={shouldReduceMotion ? undefined : staggerContainerVariants} initial={shouldReduceMotion ? undefined : "hidden"} animate={shouldReduceMotion ? undefined : "visible"} className="relative z-20 mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <m.div variants={shouldReduceMotion ? undefined : staggerItemVariants} className="rounded-2xl border border-border bg-card/80 px-4 py-3 shadow-card backdrop-blur-sm">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                    Ph?m vi hi?n t?i
                  </p>
                  <p className="mt-2 text-body-sm font-semibold text-foreground">
                    {filteredScholars.length} h?c gi? dang hi?n th?
                  </p>
                </m.div>
                <m.div variants={shouldReduceMotion ? undefined : staggerItemVariants} className="rounded-2xl border border-border bg-card/80 px-4 py-3 shadow-card backdrop-blur-sm">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                    Ch? d? k?t n?i
                  </p>
                  <p className="mt-2 text-body-sm font-semibold text-foreground">
                    {showConnections ? "Ðang hi?n th? k?t n?i" : "Ðang ?n k?t n?i"}
                  </p>
                </m.div>
                <m.div variants={shouldReduceMotion ? undefined : staggerItemVariants} className="rounded-2xl border border-border bg-card/80 px-4 py-3 shadow-card backdrop-blur-sm">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">
                    Tiêu di?m hi?n t?i
                  </p>
                  <p className="mt-2 text-body-sm font-semibold text-foreground">
                    {activeScholar ? activeScholar.name : "Chua ch?n h?c gi?"}
                  </p>
                </m.div>
              </m.div>

              <div className="absolute right-5 top-32 z-30 flex rounded-2xl border border-border bg-card/90 p-1 shadow-card backdrop-blur">
                {[
                  { label: "Thu nh? b?n d?", icon: ZoomOut, action: zoomOut },
                  { label: "Phóng to b?n d?", icon: ZoomIn, action: zoomIn },
                  { label: "Ð?t l?i zoom", icon: RotateCcw, action: resetZoom },
                ].map((control) => {
                  const Icon = control.icon;
                  return (
                    <button
                      key={control.label}
                      type="button"
                      aria-label={control.label}
                      title={control.label}
                      onClick={control.action}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl text-primary transition-colors hover:bg-primary-soft ${blueFocusClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>

              <m.div {...(shouldReduceMotion ? {} : withMotionDelay(scalePreset, 0.14))} className="relative z-10 flex min-h-[600px] items-center justify-center rounded-3xl border border-border bg-card/72 px-3 py-8 shadow-inner md:px-8">
                <svg
                  viewBox="0 0 400 700"
                  className="h-auto w-full max-w-xl select-none"
                  style={{
                    filter: "drop-shadow(var(--shadow-map-filter))",
                    transform: `scale(${mapZoom})`,
                    transformOrigin: "center",
                    transition: "transform 180ms ease",
                  }}
                >
                  <m.path
                    initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.3 }}
                    animate={{ pathLength: 1, opacity: 0.8 }}
                    transition={shouldReduceMotion ? undefined : { duration: motionDuration.ambient, ease: motionEase, delay: motionDuration.fast }}
                    d="M110,70 L250,90 L260,110 L230,135 L190,140 L160,200 L140,230 L150,260 L180,300 L210,330 L230,340 L260,390 L290,440 L310,480 L290,520 L230,550 L200,565 L220,585 L180,595 L140,625 L120,645 L135,635 L165,605 L180,575 L205,550 L210,530 L270,520 L260,480 L250,440 L240,370 L190,310 L170,290 L140,230 L160,200 L180,140 Z"
                    fill="hsl(var(--secondary-soft))"
                    stroke="hsl(var(--border))"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="opacity-80"
                  />

                  {showConnections &&
                    connectionLines.map((line, idx) => {
                      const isFiltered =
                        filteredScholars.some((s) => s.id === line.fromId) ||
                        filteredScholars.some((s) => s.id === line.toId);
                      return (
                        <m.g
                          key={`conn-${idx}`}
                          initial={shouldReduceMotion ? false : { opacity: 0 }}
                          animate={{ opacity: isFiltered ? 1 : 0.55 }}
                          transition={shouldReduceMotion ? undefined : { duration: motionDuration.slow, delay: Math.min(idx * 0.015, motionDuration.normal) }}
                          className="transition-opacity duration-300"
                        >
                          <line
                            x1={line.from.x}
                            y1={line.from.y}
                            x2={line.to.x}
                            y2={line.to.y}
                            stroke="hsl(var(--primary) / 0.16)"
                            strokeWidth={isFiltered ? "3" : "1.5"}
                          />
                          <m.line
                            initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: isFiltered ? 1 : 0.65 }}
                            transition={shouldReduceMotion ? undefined : { duration: motionDuration.ambient, delay: Math.min(idx * 0.02, motionDuration.slow) }}
                            x1={line.from.x}
                            y1={line.from.y}
                            x2={line.to.x}
                            y2={line.to.y}
                            stroke="hsl(var(--primary))"
                            strokeWidth={isFiltered ? "1.5" : "0.8"}
                            strokeOpacity={isFiltered ? 0.72 : 0.42}
                            strokeDasharray="8, 12"
                            className="animate-pulse"
                          >
                            <animate
                              attributeName="stroke-dashoffset"
                              values="100;0"
                              dur="5s"
                              repeatCount="indefinite"
                            />
                          </m.line>
                        </m.g>
                      );
                    })}

                  <defs>
                    <filter id="tooltipShadow" x="-20%" y="-20%" width="140%" height="160%">
                      <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="hsl(var(--primary))" floodOpacity="0.16" />
                    </filter>
                  </defs>

                  {filteredScholars.map((scholar, idx) => {
                    const coords = PROVINCES_COORDINATES[scholar.province];
                    if (!coords) return null;
                    const isSelected = activeScholar?.id === scholar.id;
                    const isVerified = scholar.badge;
                    const isFocused = focusedScholarId === scholar.id;
                    return (
                      <m.g
                        key={scholar.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`M? h? so h?c gi? ${scholar.name} t?i ${scholar.province}`}
                        initial={shouldReduceMotion ? false : scalePreset.initial}
                        animate={scalePreset.animate}
                        transition={shouldReduceMotion ? undefined : { ...scalePreset.transition, delay: Math.min(0.22, idx * 0.012) }}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
                        transform={`translate(${coords.x}, ${coords.y})`}
                        className="group cursor-pointer outline-none"
                        onBlur={() => setFocusedScholarId(null)}
                        onClick={(event) => handleScholarNodeClick(scholar, event)}
                        onFocus={() => setFocusedScholarId(scholar.id)}
                        onKeyDown={(event) => handleScholarNodeKeyDown(scholar, event)}
                      >
                        <title>{`M? h? so h?c gi? ${scholar.name} t?i ${scholar.province}`}</title>
                        <m.circle
                          aria-hidden="true"
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : isFocused
                                ? { r: [15, 18, 15], opacity: [0.8, 1, 0.8] }
                                : { opacity: 0 }
                          }
                          transition={shouldReduceMotion ? undefined : { duration: motionDuration.ambient, repeat: isFocused ? Infinity : 0, ease: "easeInOut" }}
                          r={isSelected ? "21" : "15"}
                          fill="none"
                          stroke="hsl(var(--card))"
                          strokeDasharray="3 3"
                          strokeWidth="2"
                          opacity={isFocused ? 1 : 0}
                          className="pointer-events-none"
                        />
                        <m.circle
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : isSelected
                                ? { scale: [1, 1.24, 1], opacity: [0.42, 0.7, 0.42] }
                                : { scale: 1, opacity: 0.16 }
                          }
                          transition={
                            shouldReduceMotion
                              ? undefined
                              : { duration: motionDuration.ambient, repeat: isSelected ? Infinity : 0, ease: "easeInOut" }
                          }
                          r={isSelected ? "18" : "10"}
                          fill={isVerified ? "hsl(var(--secondary))" : "hsl(var(--primary))"}
                          fillOpacity={isSelected ? 0.22 : 0.16}
                        />
                        <m.circle
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : isSelected
                                ? { r: [6.4, 7, 6.4] }
                                : { r: 4.5 }
                          }
                          transition={
                            shouldReduceMotion
                              ? undefined
                              : { duration: motionDuration.ambient, repeat: isSelected ? Infinity : 0, ease: "easeInOut" }
                          }
                          r={isSelected ? "6.4" : "4.5"}
                          fill={isVerified ? "hsl(var(--secondary))" : "hsl(var(--primary))"}
                          stroke="hsl(var(--card))"
                          strokeWidth="1.5"
                          className="transition-all duration-300"
                        />
                        {isVerified && (
                          <m.polygon
                            animate={shouldReduceMotion || !isSelected ? undefined : { scale: [0.86, 1, 0.86], opacity: [0.88, 1, 0.88] }}
                            transition={shouldReduceMotion ? undefined : { duration: motionDuration.ambient, repeat: isSelected ? Infinity : 0, ease: "easeInOut" }}
                            points="0,-3 1,-1 3,0 1,1 0,3 -1,1 -3,0 -1,-1"
                            fill="hsl(var(--card))"
                            transform="scale(0.8)"
                          />
                        )}
                        <g className="pointer-events-none opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                          <rect
                            x="-68"
                            y="-42"
                            width="136"
                            height="30"
                            rx="10"
                            fill="hsl(var(--card))"
                            stroke="hsl(var(--border))"
                            strokeWidth="1"
                            filter="url(#tooltipShadow)"
                          />
                          <rect
                            x="-62"
                            y="-36"
                            width="12"
                            height="12"
                            rx="4"
                            fill={isVerified ? "hsl(var(--secondary))" : "hsl(var(--primary))"}
                          />
                          <text
                            x="-44"
                            y="-30"
                            fill="hsl(var(--foreground))"
                            fontSize="8"
                            fontWeight="800"
                            textAnchor="start"
                          >
                            {scholar.name}
                          </text>
                          <text
                            x="-44"
                            y="-20"
                            fill="hsl(var(--muted-foreground))"
                            fontSize="6.5"
                            fontWeight="700"
                            textAnchor="start"
                          >
                            {scholar.province}
                          </text>
                        </g>
                      </m.g>
                    );
                  })}
                </svg>
              </m.div>

              <m.div initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.32 }} className="absolute left-5 top-32 z-20 max-w-[240px] rounded-2xl border border-border bg-card/90 p-3 text-caption text-muted-foreground shadow-card backdrop-blur-md">
                <div className="flex items-start gap-2">
                  <HelpCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                  <span>
                    Nh?n vào b?t k? di?m sáng nào d? m? b?ng h?c gi?. B? l?c ch? thay d?i ph?n hi?n th?, không làm d?i d? li?u g?c.
                  </span>
                </div>
              </m.div>

              <m.div initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.38 }} className="absolute bottom-5 left-5 z-20 rounded-2xl border border-border bg-card/90 p-4 text-caption text-muted-foreground shadow-card backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-primary" />
                  <span>T?ng s? h?c gi?: {scholars.length}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-secondary" />
                  <span>Huy hi?u xác minh: {verifiedCount}</span>
                </div>
              </m.div>
            </m.div>
          </div>
        </section>
      </div>

      {onLoadMore && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            className={`rounded-xl border border-border bg-card px-5 py-3 text-body-sm font-semibold text-primary transition-colors hover:bg-primary-soft ${blueFocusClass}`}
          >
            T?i thêm ghim
          </button>
        </div>
      )}

      <Dialog open={Boolean(showShareQR)} onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setShowShareQR(null);
        }
      }}>
      {showShareQR && (
        <AppDialogContent size="sm" className="text-center">
          <m.div
            {...scalePreset}
            className="p-6 sm:p-6"
          >
            <DialogHeader className="pr-10 text-center sm:text-center">
              <DialogTitle className="text-h4 font-bold text-foreground">QR h?c gi?</DialogTitle>
              <DialogDescription className="text-body-sm leading-relaxed text-muted-foreground">
                Dùng th? QR này nhu m?t b? m?t chia s? nhanh cho h? so h?c gi?.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-6 inline-block rounded-2xl border border-border bg-primary-soft p-6">
              <div className="inline-block rounded-xl bg-card p-3 shadow-sm">
                <div className="flex h-48 w-48 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-4">
                  <QrCode className="h-24 w-24 text-primary opacity-80" aria-hidden="true" />
                  <span className="mt-2 text-caption font-mono font-semibold text-muted-foreground">
                    YOUBELONG-SCH-{showShareQR.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
            <DialogFooter className="mt-6 sm:justify-center sm:space-x-0">
              <Button
                type="button"
                onClick={() => setShowShareQR(null)}
                className={`w-full rounded-2xl ${blueButtonClass}`}
              >
                Ðóng
              </Button>
            </DialogFooter>
          </m.div>
        </AppDialogContent>
      )}
      </Dialog>

      <Dialog open={showAddPinDialog} onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          closePinDialog();
        }
      }}>
      {showAddPinDialog && (
        <AppDialogContent size="lg" className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <m.div
            {...panelPreset}
            className="relative"
          >
            <div className="border-b border-border bg-background p-5 pr-16 sm:p-6 sm:pr-16">
              <DialogHeader>
                <span className="mb-2 inline-flex w-fit items-center gap-2 rounded-full border border-border bg-primary-soft px-3 py-1.5 text-caption font-bold uppercase tracking-eyebrow text-primary">
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  Ghim m?i
                </span>
                <DialogTitle className="text-h4 text-foreground">
                  Thêm ghim c?a b?n lên b?n d?
                </DialogTitle>
                <DialogDescription className="text-body-sm leading-relaxed text-muted-foreground">
                  Ch?n m?t d?o, vi?t ghi chú ng?n và d? h? so c?a b?n xu?t hi?n nhu m?t di?m sáng trên Tinh Hoa Map.
                </DialogDescription>
              </DialogHeader>
            </div>

            <form onSubmit={handleCreatePin} className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  {
                    label: "H? và tên *",
                    placeholder: "Nguy?n Van A",
                    type: "text",
                    value: formName,
                    setter: setFormName,
                    required: true,
                  },
                  {
                    label: "Email liên h? *",
                    placeholder: "name@example.com",
                    type: "email",
                    value: formEmail,
                    setter: setFormEmail,
                    required: true,
                  },
                ].map((field) => (
                  <div key={field.label} className="space-y-2">
                    <label className="block text-body-sm font-bold text-foreground">
                      {field.label}
                    </label>
                    <Input
                      type={field.type}
                      required={field.required}
                      placeholder={field.placeholder}
                      className="border-border bg-background"
                      value={field.value}
                      onChange={(e) => field.setter(e.target.value)}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="block text-body-sm font-bold text-foreground">
                    T?nh/Thành *
                  </label>
                  <NativeSelect
                    className="border-border bg-background"
                    value={formProvince}
                    onChange={(e) => setFormProvince(e.target.value)}
                  >
                    {(provinces.length > 0 ? provinces.map((province) => province.name) : Object.keys(PROVINCES_COORDINATES))
                      .sort()
                      .map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                  </NativeSelect>
                </div>
                <div className="space-y-2">
                  <label className="block text-body-sm font-bold text-foreground">
                    Hòn d?o *
                  </label>
                  <NativeSelect
                    aria-describedby="pin-island-help"
                    aria-invalid={!selectedIsland}
                    className="border-border bg-background"
                    value={selectedIsland?.id ?? ""}
                    onChange={(e) => {
                      const nextIsland = islandExperience.find((island) => island.id === e.target.value);
                      if (nextIsland) {
                        handleSelectIsland(nextIsland);
                      }
                    }}
                  >
                    <option value="" disabled>
                      Ch?n 1 trong 6 d?o
                    </option>
                    {islandExperience.map((island) => (
                      <option key={island.id} value={island.id}>
                        {island.name}
                      </option>
                    ))}
                  </NativeSelect>
                  <p id="pin-island-help" className="text-caption font-semibold text-primary">
                    B?t bu?c ch?n d?o tru?c khi xác nh?n ghim.
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="block text-body-sm font-bold text-foreground">
                    Tru?ng h?c *
                  </label>
                  <Input
                    type="text"
                    required
                    placeholder="Tru?ng h?c c?a b?n"
                    className="border-border bg-background"
                    value={formSchool}
                    onChange={(e) => setFormSchool(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-body-sm font-bold text-foreground">
                    Ngành h?c mong mu?n *
                  </label>
                  <Input
                    type="text"
                    required
                    placeholder="Khoa h?c máy tính, AI..."
                    className="border-border bg-background"
                    value={formMajor}
                    onChange={(e) => setFormMajor(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-body-sm font-bold text-foreground">
                    Linh v?c quan tâm
                  </label>
                  <Input
                    type="text"
                    placeholder="UI/UX, An toàn thông tin..."
                    className="border-border bg-background"
                    value={formInterest}
                    onChange={(e) => setFormInterest(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-3xl border border-border bg-background p-4">
                <label htmlFor="pin-note" className="block text-body-sm font-bold text-foreground">
                  Ghi chú ghim *
                </label>
                <Textarea
                  id="pin-note"
                  ref={pinNoteRef}
                  required
                  maxLength={MAX_PIN_NOTE_LENGTH}
                  rows={3}
                  aria-describedby="pin-note-help pin-note-counter pin-note-error"
                  aria-invalid={Boolean(pinNoteError)}
                  placeholder="Ví d?: Mình mê AI, thích làm video và mu?n tìm d?ng d?i cùng xây d? án xanh."
                  className={`resize-none overflow-hidden ${
                    pinNoteError
                      ? "border-destructive/35 bg-destructive/10 focus-visible:ring-destructive/20"
                      : "border-border bg-card"
                  }`}
                  value={formIntro}
                  onChange={(e) => {
                    setFormIntro(e.target.value);
                    if (pinNoteError && e.target.value.trim()) {
                      setPinNoteError(null);
                    }
                  }}
                />
                <div className="flex flex-col gap-1 text-caption font-semibold text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                  <span id="pin-note-help">T?i da 150 ký t? d? hi?n th? d?p trong pop-up.</span>
                  <span
                    id="pin-note-counter"
                    aria-live="polite"
                    className={formIntro.length >= 140 ? "font-bold text-primary" : ""}
                  >
                    {formIntro.length}/{MAX_PIN_NOTE_LENGTH}
                  </span>
                </div>
                <p
                  id="pin-note-error"
                  className={`text-caption font-semibold ${pinNoteError ? "text-destructive" : "sr-only"}`}
                >
                  {pinNoteError ?? "Ghi chú ghim h?p l?."}
                </p>
              </div>

              <DialogFooter className="border-t border-border pt-5 sm:space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closePinDialog}
                  className="rounded-xl"
                >
                  H?y
                </Button>
                <Button
                  type="submit"
                  disabled={!canSubmitPin}
                  aria-disabled={!canSubmitPin}
                  title={pinSubmitBlockReason}
                  className={`rounded-xl ${blueButtonClass}`}
                >
                  {isSubmittingPin ? "Ðang g?i..." : "Xác nh?n ghim"}
                </Button>
              </DialogFooter>
            </form>
          </m.div>
        </AppDialogContent>
      )}
      </Dialog>
    </div>
  );
}
