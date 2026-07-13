"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Share2, MapPin, Star, GraduationCap, Compass, HelpCircle, Heart, PlusCircle, X, QrCode, Sparkles, Users, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppImage } from "@/shared/components/AppImage";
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
  "Lạng Sơn": { x: 230, y: 110 },
  "Quảng Ninh": { x: 230, y: 135 },
  "Hà Nội": { x: 180, y: 140 },
  "Hải Phòng": { x: 210, y: 145 },
  "Thanh Hóa": { x: 160, y: 200 },
  "Nghệ An": { x: 140, y: 230 },
  "Hà Tĩnh": { x: 150, y: 260 },
  "Quảng Bình": { x: 170, y: 290 },
  "Quảng Trị": { x: 190, y: 310 },
  "Thừa Thiên Huế": { x: 210, y: 330 },
  "Đà Nẵng": { x: 230, y: 340 },
  "Quảng Nam": { x: 240, y: 370 },
  "Quảng Ngãi": { x: 260, y: 395 },
  "Gia Lai": { x: 250, y: 440 },
  "Bình Định": { x: 280, y: 425 },
  "Phú Yên": { x: 290, y: 460 },
  "Đắk Lắk": { x: 260, y: 480 },
  "Khánh Hòa": { x: 300, y: 490 },
  "Ninh Thuận": { x: 295, y: 520 },
  "Lâm Đồng": { x: 270, y: 520 },
  "Bình Phước": { x: 210, y: 530 },
  "Tây Ninh": { x: 190, y: 545 },
  "Bình Dương": { x: 205, y: 550 },
  "Đồng Nai": { x: 225, y: 560 },
  "TP. Hồ Chí Minh": { x: 200, y: 565 },
  "Bà Rịa - Vũng Tàu": { x: 220, y: 585 },
  "Long An": { x: 185, y: 575 },
  "Đồng Tháp": { x: 165, y: 575 },
  "An Giang": { x: 145, y: 580 },
  "Cần Thơ": { x: 155, y: 595 },
  "Vĩnh Long": { x: 165, y: 590 },
  "Bến Tre": { x: 180, y: 595 },
  "Trà Vinh": { x: 170, y: 605 },
  "Kiên Giang": { x: 130, y: 595 },
  "Hậu Giang": { x: 145, y: 605 },
  "Sóc Trăng": { x: 160, y: 615 },
  "Bạc Liêu": { x: 140, y: 625 },
  "Cà Mau": { x: 120, y: 640 },
};

const revealTransition = {
  duration: 0.55,
  ease: [0.22, 1, 0.36, 1],
} as const;

const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06,
    },
  },
} as const;

const staggerItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: revealTransition,
  },
} as const;

const MAX_PIN_NOTE_LENGTH = 150;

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
  const [selectedProvince, setSelectedProvince] = useState<string>("Tất cả");
  const [selectedMajor, setSelectedMajor] = useState<string>("Tất cả");
  const [activeScholar, setActiveScholar] = useState<Scholar | null>(null);
  const [selectedIslandId, setSelectedIslandId] = useState<string>("");
  const [showConnections, setShowConnections] = useState(true);
  const [showAddPinDialog, setShowAddPinDialog] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [showShareQR, setShowShareQR] = useState<string | null>(null);
  const [focusedScholarId, setFocusedScholarId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const [formName, setFormName] = useState("");
  const [formProvince, setFormProvince] = useState("Hà Nội");
  const [formSchool, setFormSchool] = useState("");
  const [formMajor, setFormMajor] = useState("");
  const [formInterest, setFormInterest] = useState("");
  const [formIntro, setFormIntro] = useState("");
  const [pinNoteError, setPinNoteError] = useState<string | null>(null);
  const [formEmail, setFormEmail] = useState("");
  const [isSubmittingPin, setIsSubmittingPin] = useState(false);
  const pinNoteRef = useRef<HTMLTextAreaElement | null>(null);

  const uniqueProvinces = [
    "Tất cả",
    ...Array.from(new Set(scholars.map((s) => s.province))),
  ];
  const uniqueMajors = [
    "Tất cả",
    ...Array.from(new Set([...islands.map((island) => island.name), ...scholars.map((s) => s.desiredMajor)])),
  ];

  const filteredScholars = scholars.filter((scholar) => {
    const matchesSearch =
      scholar.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scholar.school.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scholar.interestField.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProvince =
      selectedProvince === "Tất cả" || scholar.province === selectedProvince;
    const matchesMajor =
      selectedMajor === "Tất cả" || scholar.desiredMajor === selectedMajor;
    return matchesSearch && matchesProvince && matchesMajor;
  });

  const filteredProvinceCount = new Set(
    filteredScholars.map((scholar) => scholar.province),
  ).size;
  const verifiedCount = scholars.filter((scholar) => scholar.badge).length;
  const islandExperience = islands.slice(0, 6);
  const selectedIsland =
    islandExperience.find((island) => island.id === selectedIslandId) ?? null;
  const canSubmitPin =
    Boolean(selectedIsland) &&
    formIntro.trim().length > 0 &&
    formIntro.length <= MAX_PIN_NOTE_LENGTH &&
    !isSubmittingPin;
  const selectedIslandScholars = selectedIsland
    ? scholars.filter((scholar) => scholar.desiredMajor === selectedIsland.name)
    : [];
  const recentIslandPin = selectedIslandScholars[0] ?? null;
  const pinSubmitBlockReason = !selectedIsland
    ? "Vui lòng chọn một đảo trước khi xác nhận ghim"
    : !formIntro.trim()
      ? "Vui lòng nhập ghi chú ghim trước khi xác nhận"
      : undefined;

  useEffect(() => {
    const textarea = pinNoteRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [formIntro, showAddPinDialog]);

  const connectionLines: Array<{
    from: { x: number; y: number };
    to: { x: number; y: number };
    fromId: string;
    toId: string;
  }> = [];
  const processedPairs = new Set<string>();

  scholars.forEach((s) => {
    const sCoords = PROVINCES_COORDINATES[s.province];
    if (!sCoords) return;
    s.connections.forEach((connId) => {
      const conn = scholars.find((x) => x.id === connId);
      if (conn) {
        const connCoords = PROVINCES_COORDINATES[conn.province];
        if (connCoords) {
          const pairKey = [s.id, conn.id].sort().join("-");
          if (!processedPairs.has(pairKey)) {
            processedPairs.add(pairKey);
            connectionLines.push({
              from: sCoords,
              to: connCoords,
              fromId: s.id,
              toId: conn.id,
            });
          }
        }
      }
    });
  });

  const handleShareProfile = (scholar: Scholar, e: MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/scholar/${scholar.id}`;
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleCreatePin = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert("Vui lòng đăng nhập trước khi tạo ghim.");
      return;
    }

    if (!onCreatePin) {
      alert("Dịch vụ tạo ghim chưa sẵn sàng.");
      return;
    }

    const province = provinces.find((item) => item.name === formProvince) ?? provinces[0];
    const island = selectedIsland;
    const cycle = cycles.find((item) => item.status === "ACTIVE") ?? cycles[0];

    if (!province || !island || !cycle) {
      alert("Dữ liệu tỉnh/thành, đảo hoặc khóa chưa sẵn sàng từ hệ thống.");
      return;
    }

    if (!formIntro.trim()) {
      setPinNoteError("Vui lòng viết ghi chú ngắn cho ghim của bạn.");
      pinNoteRef.current?.focus();
      return;
    }

    if (formIntro.length > MAX_PIN_NOTE_LENGTH) {
      setPinNoteError(`Ghi chú không được vượt quá ${MAX_PIN_NOTE_LENGTH} ký tự.`);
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
      alert(error instanceof Error ? error.message : "Không thể tạo ghim lúc này.");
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
  };

  const handleSelectScholar = (scholar: Scholar) => {
    setActiveScholar(scholar);
    onSelectScholar?.(scholar);
  };

  const activateScholarNode = (scholar: Scholar) => {
    handleSelectScholar(scholar);
  };

  const handleScholarNodeClick = (scholar: Scholar, event: MouseEvent<SVGGElement>) => {
    event.stopPropagation();
    activateScholarNode(scholar);
  };

  const handleScholarNodeKeyDown = (scholar: Scholar, event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    activateScholarNode(scholar);
  };

  const handleSelectIsland = (island: MapIsland) => {
    setSelectedIslandId(island.id);
    setSelectedMajor(island.name);
  };

  const closePinDialog = () => {
    setShowAddPinDialog(false);
    setPinNoteError(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8" id="tinh_hoa_map_section">
      <motion.section initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={revealTransition} className="overflow-hidden rounded-[34px] border border-emerald-100/70 bg-[linear-gradient(135deg,#fbf8ef_0%,#f5fbf7_50%,#ffffff_100%)] shadow-sm">
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 lg:p-8">
          <div className="space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Giai đoạn 6 Bố cục bản đồ
            </span>
            <div className="space-y-3">
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
                Tinh Hoa Map trở thành trung tâm kết nối cộng đồng
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-gray-600 md:text-base">
                Khám phá mạng lưới học giả bằng bố cục không gian rõ ràng hơn: bộ lọc bên trái, bản đồ ở trung tâm và hồ sơ được chọn ở cột phải.
              </p>
            </div>
          </div>

          <motion.div variants={shouldReduceMotion ? undefined : staggerContainerVariants} initial={shouldReduceMotion ? undefined : "hidden"} animate={shouldReduceMotion ? undefined : "visible"} className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-4">
            {[
              {
                icon: Users,
                label: "Tổng số học giả",
                value: scholars.length,
                tone: "bg-white text-gray-900",
              },
              {
                icon: Star,
                label: "Huy hiệu xác minh",
                value: verifiedCount,
                tone: "bg-amber-50 text-amber-900",
              },
              {
                icon: Network,
                label: "Tỉnh/thành đang hiển thị",
                value: filteredProvinceCount,
                tone: "bg-emerald-50 text-emerald-900",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <motion.div key={item.label} variants={shouldReduceMotion ? undefined : staggerItemVariants} whileHover={shouldReduceMotion ? undefined : { y: -4, scale: 1.01 }} className={`rounded-[24px] border border-white/80 p-4 shadow-sm ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                  <p className="mt-6 text-2xl font-extrabold tracking-tight">{item.value}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    {item.label}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </motion.section>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-[24px] bg-emerald-50" />
          ))}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-[24px] border border-rose-100 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
          {errorMessage}
        </div>
      )}

      <motion.section
        initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.08 }}
        className="overflow-hidden rounded-[36px] border border-emerald-100 bg-[radial-gradient(circle_at_top_left,#fff7dd_0%,#ecfdf5_42%,#ffffff_100%)] p-5 shadow-sm md:p-7"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-3 py-1 text-[11px] font-black uppercase tracking-[0.24em] text-emerald-800 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Quần đảo Tinh Hoa
            </span>
            <div>
              <h3 className="text-2xl font-black tracking-tight text-slate-950 md:text-4xl">
                Chọn một trong 6 hòn đảo để thả ghim của bạn
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
                Mỗi đảo đại diện cho một nhóm sở thích và năng lượng riêng. Nhấn vào đảo để lọc cộng đồng cùng tần số, rồi gửi một ghi chú ngắn tối đa 150 ký tự.
              </p>
            </div>
          </div>

          <div className="rounded-[26px] border border-white/80 bg-white/85 p-4 shadow-sm">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
              Đảo đang chọn
            </p>
            <p className="mt-2 text-lg font-black text-slate-950">
              {selectedIsland?.name ?? "Chưa chọn đảo"}
            </p>
            {!selectedIsland && (
              <p className="mt-1 max-w-[220px] text-xs font-semibold leading-relaxed text-amber-700">
                Hãy chọn một đảo bên dưới trước khi tạo ghim.
              </p>
            )}
            <Button
              type="button"
              disabled={!selectedIsland}
              onClick={() => setShowAddPinDialog(true)}
              className="mt-4 rounded-2xl bg-[#014D2D] px-5 font-bold hover:bg-[#0A5C36]"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Đặt dấu ấn
            </Button>
          </div>
        </div>

        <motion.div
          variants={shouldReduceMotion ? undefined : staggerContainerVariants}
          initial={shouldReduceMotion ? undefined : "hidden"}
          animate={shouldReduceMotion ? undefined : "visible"}
          className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {islandExperience.map((island) => {
            const islandScholarCount = scholars.filter((scholar) => scholar.desiredMajor === island.name).length;
            return (
              <motion.div key={island.id} variants={shouldReduceMotion ? undefined : staggerItemVariants}>
                <IslandComponent
                  island={island}
                  scholarCount={islandScholarCount}
                  pinCount={islandScholarCount}
                  isActive={selectedIsland?.id === island.id}
                  onSelect={handleSelectIsland}
                />
              </motion.div>
            );
          })}
        </motion.div>

        {!isLoading && islandExperience.length === 0 && (
          <div className="mt-6 rounded-[28px] border border-dashed border-amber-200 bg-amber-50 px-5 py-4 text-sm font-semibold text-amber-800">
            Chưa tải được dữ liệu 6 đảo từ hệ thống. Vui lòng thử lại sau.
          </div>
        )}

        <AnimatePresence mode="wait">
          {selectedIsland && (
            <motion.div
              key={selectedIsland.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -18, scale: 0.98 }}
              transition={shouldReduceMotion ? undefined : { type: "spring", stiffness: 240, damping: 24 }}
              className="mt-7 overflow-hidden rounded-[34px] border border-white/80 bg-white/90 shadow-xl shadow-emerald-950/5 backdrop-blur"
            >
              <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
                <div
                  className="relative overflow-hidden p-6 text-white md:p-8"
                  style={{
                    background: `linear-gradient(135deg, ${selectedIsland.primaryColorHex}, ${selectedIsland.secondaryColorHex})`,
                  }}
                >
                  <motion.div
                    aria-hidden="true"
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : { x: [0, 18, 0], y: [0, -14, 0], scale: [1, 1.08, 1] }
                    }
                    transition={shouldReduceMotion ? undefined : { duration: 9, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -right-14 -top-16 h-44 w-44 rounded-full bg-white/20 blur-3xl"
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : { x: [0, -14, 0], y: [0, 10, 0], scale: [1, 1.05, 1] }
                    }
                    transition={shouldReduceMotion ? undefined : { duration: 11, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                    className="absolute -bottom-20 left-12 h-56 w-56 rounded-full bg-black/15 blur-3xl"
                  />

                  <div className="relative space-y-5">
                    <span className="inline-flex rounded-full bg-white/18 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] backdrop-blur">
                      Đảo đang khám phá
                    </span>
                    <div>
                      <h4 className="text-3xl font-black tracking-tight md:text-5xl">
                        {selectedIsland.name}
                      </h4>
                      <p className="mt-3 max-w-xl text-sm font-semibold leading-relaxed text-white/90 md:text-base">
                        {selectedIsland.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:max-w-md">
                      <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={shouldReduceMotion ? undefined : { delay: 0.08 }}
                        className="rounded-[24px] border border-white/20 bg-white/16 p-4 backdrop-blur"
                      >
                        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white/75">
                          Học giả
                        </p>
                        <p className="mt-2 text-3xl font-black">{selectedIslandScholars.length}</p>
                      </motion.div>
                      <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={shouldReduceMotion ? undefined : { delay: 0.12 }}
                        className="rounded-[24px] border border-white/20 bg-white/16 p-4 backdrop-blur"
                      >
                        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white/75">
                          Ghim
                        </p>
                        <p className="mt-2 text-3xl font-black">{selectedIslandScholars.length}</p>
                      </motion.div>
                    </div>
                  </div>
                </div>

                <div className="space-y-5 p-6 md:p-8">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-400">
                        Ghim gần đây
                      </p>
                      <h5 className="mt-2 text-2xl font-black tracking-tight text-slate-950">
                        {recentIslandPin ? "Một dấu ấn mới từ cộng đồng" : "Chưa có ghim nào trên đảo này"}
                      </h5>
                    </div>
                    <span className="inline-flex w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                      {selectedIsland.theme}
                    </span>
                  </div>

                  {recentIslandPin ? (
                    <motion.article
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.1 }}
                      className="rounded-[28px] border border-slate-100 bg-slate-50 p-5"
                    >
                      <div className="flex items-start gap-4">
                        <AppImage
                          src={recentIslandPin.avatar}
                          alt={recentIslandPin.name}
                          width={64}
                          height={64}
                          referrerPolicy="no-referrer"
                          className="h-16 w-16 rounded-2xl object-cover ring-4 ring-white"
                        />
                        <div className="min-w-0">
                          <p className="text-lg font-black text-slate-950">{recentIslandPin.name}</p>
                          <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                            {recentIslandPin.province}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-slate-600">
                            “{recentIslandPin.intro}”
                          </p>
                        </div>
                      </div>
                    </motion.article>
                  ) : (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.1 }}
                      className="rounded-[28px] border border-dashed border-slate-200 bg-slate-50 p-6 text-sm leading-relaxed text-slate-500"
                    >
                      Hãy là người đầu tiên đặt một dấu ấn lên {selectedIsland.name}. Một ghi chú ngắn cũng đủ để người cùng tần số tìm thấy bạn.
                    </motion.div>
                  )}

                  <Button
                    type="button"
                    onClick={() => setShowAddPinDialog(true)}
                    className="h-12 w-full rounded-2xl bg-[#014D2D] font-black hover:bg-[#0A5C36] sm:w-auto sm:px-6"
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Đặt dấu ấn
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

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
              onOpenAddPin={() => setShowAddPinDialog(true)}
              onProvinceChange={setSelectedProvince}
              onResetFilters={() => {
                setSearchQuery("");
                setSelectedProvince("Tất cả");
                setSelectedMajor("Tất cả");
                setSelectedIslandId("");
                setShowConnections(true);
              }}
              onSearchChange={setSearchQuery}
              onToggleConnections={() => setShowConnections(!showConnections)}
            />

            <AnimatePresence mode="wait">
              {activeScholar ? (
                <motion.section
                  key={activeScholar.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="overflow-hidden rounded-[30px] border border-gray-100 bg-white shadow-sm"
                >
                  <div className={`h-2 ${activeScholar.badge ? "bg-gradient-to-r from-amber-400 to-amber-500" : "bg-gradient-to-r from-emerald-500 to-teal-600"}`} />
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                          <MapPin className="h-3.5 w-3.5" />
                          {activeScholar.province}
                        </span>
                        {activeScholar.badge && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            Học giả đã xác minh
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveScholar(null)}
                        aria-label="Đóng bảng học giả"
                        title="Đóng bảng học giả"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-6 flex items-center gap-4">
                      <div className="relative">
                        <AppImage
                          src={activeScholar.avatar}
                          alt={activeScholar.name}
                          width={80}
                          height={80}
                          referrerPolicy="no-referrer"
                          className={`h-20 w-20 rounded-[22px] object-cover shadow-md ${activeScholar.badge ? "ring-4 ring-amber-400 ring-offset-2" : "ring-4 ring-emerald-500/20 ring-offset-2"}`}
                        />
                        {activeScholar.badge && (
                          <div className="absolute -bottom-1 -right-1 rounded-full border-2 border-white bg-amber-400 p-1.5 text-white shadow-md">
                            <Star className="h-3 w-3 fill-white text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold tracking-tight text-gray-900">
                          {activeScholar.name}
                        </h3>
                        <p className="text-sm text-gray-500">{activeScholar.school}</p>
                        <p className="mt-1 text-xs font-mono text-gray-400">
                          ID: {activeScholar.id}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 space-y-5">
                      {[
                        {
                          icon: GraduationCap,
                          color: "bg-emerald-50 text-emerald-700",
                          label: "Ngành học mong muốn",
                          value: activeScholar.desiredMajor,
                        },
                        {
                          icon: Heart,
                          color: "bg-amber-50 text-amber-700",
                          label: "Lĩnh vực quan tâm",
                          value: activeScholar.interestField,
                        },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div key={item.label} className="flex gap-3">
                            <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <div>
                              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                {item.label}
                              </h4>
                              <p className="mt-0.5 text-sm font-semibold text-gray-800">
                                {item.value}
                              </p>
                            </div>
                          </div>
                        );
                      })}

                      <div className="flex gap-3">
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gray-50 text-gray-700">
                          <Compass className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                            Giới thiệu
                          </h4>
                          <p className="mt-1 text-sm italic leading-relaxed text-gray-600">
                            &quot;{activeScholar.intro}&quot;
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                          Định hướng phát triển
                        </h4>
                        <p className="mt-2 text-sm font-medium leading-relaxed text-gray-700">
                          {activeScholar.direction}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 flex gap-2 border-t border-gray-100 pt-6">
                      <button
                        onClick={(e) => handleShareProfile(activeScholar, e)}
                        className="flex-1 rounded-2xl bg-[#014D2D]/10 px-4 py-3 text-sm font-bold text-[#014D2D] transition-colors hover:bg-[#014D2D]/15"
                      >
                        <span className="flex items-center justify-center gap-1.5">
                          <Share2 className="h-4 w-4" />
                          {copiedUrl ? "Đã sao chép liên kết" : "Chia sẻ hồ sơ"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowShareQR(activeScholar.id)}
                        aria-label={`Hiện mã QR cho ${activeScholar.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
                        title="Hiện mã QR"
                      >
                        <QrCode className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </motion.section>
              ) : (
                <motion.section
                  key="empty-detail"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="rounded-[30px] border border-dashed border-gray-200 bg-white p-6 text-center shadow-sm"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <MapPin className="h-8 w-8 animate-bounce" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold tracking-tight text-gray-900">
                    Chọn một điểm học giả
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
                    Chọn một điểm sáng bất kỳ trên bản đồ để mở hồ sơ học giả và xem mạng lưới cộng đồng trong ngữ cảnh.
                  </p>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </aside>

        <section className="space-y-6 xl:col-span-8">
          <div className="overflow-hidden rounded-[32px] border border-gray-100 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">
                  Không gian bản đồ
                </p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
                  Chòm sao học giả trên khắp Việt Nam
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 font-semibold text-gray-700">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Điểm học giả
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 font-semibold text-gray-700">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
                  Điểm đã xác minh
                </span>
              </div>
            </div>

            <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.12 }} className="relative min-h-[720px] overflow-hidden bg-gray-950 p-5 md:p-6">
              <motion.div initial={shouldReduceMotion ? false : { opacity: 0 }} animate={{ opacity: 0.3 }} transition={shouldReduceMotion ? undefined : { duration: 0.8, delay: 0.2 }} className="absolute inset-0 bg-[linear-gradient(to_right,#18212f_1px,transparent_1px),linear-gradient(to_bottom,#18212f_1px,transparent_1px)] bg-[size:32px_32px] opacity-30" />
              <motion.div animate={shouldReduceMotion ? undefined : { x: [0, 18, 0], y: [0, -12, 0], scale: [1, 1.08, 1] }} transition={shouldReduceMotion ? undefined : { duration: 12, repeat: Infinity, ease: "easeInOut" }} className="absolute -left-12 top-8 h-56 w-56 rounded-full bg-emerald-500/20 blur-[120px]" />
              <motion.div animate={shouldReduceMotion ? undefined : { x: [0, -16, 0], y: [0, 10, 0], scale: [1, 1.06, 1] }} transition={shouldReduceMotion ? undefined : { duration: 14, repeat: Infinity, ease: "easeInOut", delay: 0.6 }} className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-[#014D2D]/30 blur-[140px]" />

              <motion.div variants={shouldReduceMotion ? undefined : staggerContainerVariants} initial={shouldReduceMotion ? undefined : "hidden"} animate={shouldReduceMotion ? undefined : "visible"} className="relative z-20 mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <motion.div variants={shouldReduceMotion ? undefined : staggerItemVariants} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gray-400">
                    Phạm vi hiện tại
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {filteredScholars.length} học giả đang hiển thị
                  </p>
                </motion.div>
                <motion.div variants={shouldReduceMotion ? undefined : staggerItemVariants} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gray-400">
                    Chế độ kết nối
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {showConnections ? "Đang hiển thị kết nối" : "Đang ẩn kết nối"}
                  </p>
                </motion.div>
                <motion.div variants={shouldReduceMotion ? undefined : staggerItemVariants} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gray-400">
                    Tiêu điểm hiện tại
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {activeScholar ? activeScholar.name : "Chưa chọn học giả"}
                  </p>
                </motion.div>
              </motion.div>

              <motion.div initial={shouldReduceMotion ? false : { scale: 0.97, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.18 }} className="relative z-10 flex min-h-[600px] items-center justify-center rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.06),transparent_55%)] px-3 py-8 md:px-8">
                <svg
                  viewBox="0 0 400 700"
                  className="h-auto w-full max-w-xl select-none"
                  style={{ filter: "drop-shadow(0 10px 40px rgba(0, 0, 0, 0.35))" }}
                >
                  <motion.path
                    initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.3 }}
                    animate={{ pathLength: 1, opacity: 0.8 }}
                    transition={shouldReduceMotion ? undefined : { duration: 1.1, ease: "easeInOut", delay: 0.2 }}
                    d="M110,70 L250,90 L260,110 L230,135 L190,140 L160,200 L140,230 L150,260 L180,300 L210,330 L230,340 L260,390 L290,440 L310,480 L290,520 L230,550 L200,565 L220,585 L180,595 L140,625 L120,645 L135,635 L165,605 L180,575 L205,550 L210,530 L270,520 L260,480 L250,440 L240,370 L190,310 L170,290 L140,230 L160,200 L180,140 Z"
                    fill="#101826"
                    stroke="#324152"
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
                        <motion.g
                          key={`conn-${idx}`}
                          initial={shouldReduceMotion ? false : { opacity: 0 }}
                          animate={{ opacity: isFiltered ? 1 : 0.55 }}
                          transition={shouldReduceMotion ? undefined : { duration: 0.45, delay: idx * 0.02 }}
                          className="transition-opacity duration-300"
                        >
                          <line
                            x1={line.from.x}
                            y1={line.from.y}
                            x2={line.to.x}
                            y2={line.to.y}
                            stroke="rgba(16, 185, 129, 0.15)"
                            strokeWidth={isFiltered ? "3" : "1.5"}
                          />
                          <motion.line
                            initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: isFiltered ? 1 : 0.65 }}
                            transition={shouldReduceMotion ? undefined : { duration: 0.9, delay: idx * 0.03 }}
                            x1={line.from.x}
                            y1={line.from.y}
                            x2={line.to.x}
                            y2={line.to.y}
                            stroke="url(#lineGradient)"
                            strokeWidth={isFiltered ? "1.5" : "0.8"}
                            strokeDasharray="8, 12"
                            className="animate-pulse"
                          >
                            <animate
                              attributeName="stroke-dashoffset"
                              values="100;0"
                              dur="5s"
                              repeatCount="indefinite"
                            />
                          </motion.line>
                        </motion.g>
                      );
                    })}

                  <defs>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.8" />
                      <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#059669" stopOpacity="0.8" />
                    </linearGradient>
                    <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="1" />
                      <stop offset="40%" stopColor="#10B981" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="verifiedGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#FBBF24" stopOpacity="1" />
                      <stop offset="40%" stopColor="#FBBF24" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {filteredScholars.map((scholar, idx) => {
                    const coords = PROVINCES_COORDINATES[scholar.province];
                    if (!coords) return null;
                    const isSelected = activeScholar?.id === scholar.id;
                    const isVerified = scholar.badge;
                    const isFocused = focusedScholarId === scholar.id;
                    return (
                      <motion.g
                        key={scholar.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Mở hồ sơ học giả ${scholar.name} tại ${scholar.province}`}
                        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.25 + idx * 0.025 }}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
                        transform={`translate(${coords.x}, ${coords.y})`}
                        className="group cursor-pointer outline-none"
                        onBlur={() => setFocusedScholarId(null)}
                        onClick={(event) => handleScholarNodeClick(scholar, event)}
                        onFocus={() => setFocusedScholarId(scholar.id)}
                        onKeyDown={(event) => handleScholarNodeKeyDown(scholar, event)}
                      >
                        <title>{`Mở hồ sơ học giả ${scholar.name} tại ${scholar.province}`}</title>
                        <motion.circle
                          aria-hidden="true"
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : isFocused
                                ? { r: [15, 18, 15], opacity: [0.8, 1, 0.8] }
                                : { opacity: 0 }
                          }
                          transition={shouldReduceMotion ? undefined : { duration: 1.4, repeat: isFocused ? Infinity : 0, ease: "easeInOut" }}
                          r={isSelected ? "21" : "15"}
                          fill="none"
                          stroke="#FFFFFF"
                          strokeDasharray="3 3"
                          strokeWidth="2"
                          opacity={isFocused ? 1 : 0}
                          className="pointer-events-none"
                        />
                        <motion.circle
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : isSelected
                                ? { scale: [1, 1.35, 1], opacity: [0.5, 0.95, 0.5] }
                                : { scale: [1, 1.18, 1], opacity: [0.22, 0.48, 0.22] }
                          }
                          transition={
                            shouldReduceMotion
                              ? undefined
                              : { duration: isSelected ? 1.7 : 3.2, repeat: Infinity, ease: "easeInOut" }
                          }
                          r={isSelected ? "18" : "10"}
                          fill={isVerified ? "url(#verifiedGlow)" : "url(#nodeGlow)"}
                        />
                        <motion.circle
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : isSelected
                                ? { r: [6.4, 7.2, 6.4] }
                                : { r: [4.5, 5.1, 4.5] }
                          }
                          transition={
                            shouldReduceMotion
                              ? undefined
                              : { duration: isSelected ? 1.6 : 2.8, repeat: Infinity, ease: "easeInOut" }
                          }
                          r={isSelected ? "6.4" : "4.5"}
                          fill={isVerified ? "#FBBF24" : "#10B981"}
                          stroke="#1F2937"
                          strokeWidth="1.5"
                          className="transition-all duration-300"
                        />
                        {isVerified && (
                          <motion.polygon
                            animate={shouldReduceMotion ? undefined : { scale: [0.82, 1, 0.82], opacity: [0.8, 1, 0.8] }}
                            transition={shouldReduceMotion ? undefined : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                            points="0,-3 1,-1 3,0 1,1 0,3 -1,1 -3,0 -1,-1"
                            fill="#FFFFFF"
                            transform="scale(0.8)"
                          />
                        )}
                        <g className="pointer-events-none opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                          <rect
                            x="-58"
                            y="-28"
                            width="116"
                            height="18"
                            rx="4"
                            fill="#111827"
                            stroke="#374151"
                            strokeWidth="1"
                          />
                          <text
                            y="-16"
                            fill="#FFFFFF"
                            fontSize="8"
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {scholar.name} ({scholar.province})
                          </text>
                        </g>
                      </motion.g>
                    );
                  })}
                </svg>
              </motion.div>

              <motion.div initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.32 }} className="absolute left-5 top-32 z-20 max-w-[240px] rounded-2xl border border-white/10 bg-gray-950/80 p-3 text-xs text-gray-300 backdrop-blur-md">
                <div className="flex items-start gap-2">
                  <HelpCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                  <span>
                    Nhấn vào bất kỳ điểm sáng nào để mở bảng học giả. Bộ lọc chỉ thay đổi phần hiển thị, không làm đổi dữ liệu gốc.
                  </span>
                </div>
              </motion.div>

              <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={shouldReduceMotion ? undefined : { ...revealTransition, delay: 0.38 }} className="absolute bottom-5 left-5 z-20 rounded-2xl border border-white/10 bg-gray-950/80 p-4 text-xs text-gray-300 backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span>Tổng số học giả: {scholars.length}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span>Huy hiệu xác minh: {verifiedCount}</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </div>

      {onLoadMore && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            className="rounded-2xl border border-emerald-100 bg-white px-5 py-3 text-sm font-bold text-[#014D2D] transition-colors hover:bg-emerald-50"
          >
            Tải thêm ghim
          </button>
        </div>
      )}

      {showShareQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-sm rounded-[30px] bg-white p-8 text-center shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowShareQR(null)}
              aria-label="Đóng mã QR"
              title="Đóng mã QR"
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-gray-900">QR học giả</h3>
            <p className="mt-2 text-xs text-gray-500">
              Dùng thẻ QR này như một bề mặt chia sẻ nhanh cho hồ sơ học giả.
            </p>
            <div className="mt-6 inline-block rounded-2xl border border-emerald-100 bg-[#014D2D]/5 p-6">
              <div className="inline-block rounded-xl bg-white p-3 shadow-sm">
                <div className="flex h-48 w-48 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-100 p-4">
                  <QrCode className="h-24 w-24 text-[#014D2D] opacity-80" />
                  <span className="mt-2 text-[10px] font-mono text-gray-400">
                    YOUBELONG-SCH-{showShareQR.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowShareQR(null)}
              className="mt-6 w-full rounded-2xl bg-[#014D2D] py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36]"
            >
              Đóng
            </button>
          </motion.div>
        </div>
      )}

      {showAddPinDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="relative my-8 max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-[30px] bg-white p-5 shadow-2xl sm:p-6"
          >
            <button
              type="button"
              onClick={closePinDialog}
              aria-label="Đóng hộp tạo ghim"
              title="Đóng hộp tạo ghim"
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <PlusCircle className="h-5 w-5 text-emerald-600" />
              Thêm ghim của bạn lên bản đồ
            </h3>
            <p className="mb-6 mt-2 text-xs text-gray-500">
              Điền thông tin để hồ sơ của bạn xuất hiện như một điểm sáng trên bản đồ cộng đồng Tinh Hoa.
            </p>

            <form onSubmit={handleCreatePin} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  {
                    label: "Họ và tên *",
                    placeholder: "Nguyễn Văn A",
                    type: "text",
                    value: formName,
                    setter: setFormName,
                    required: true,
                  },
                  {
                    label: "Email liên hệ *",
                    placeholder: "name@example.com",
                    type: "email",
                    value: formEmail,
                    setter: setFormEmail,
                    required: true,
                  },
                ].map((field) => (
                  <div key={field.label} className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                      {field.label}
                    </label>
                    <input
                      type={field.type}
                      required={field.required}
                      placeholder={field.placeholder}
                      className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                      value={field.value}
                      onChange={(e) => field.setter(e.target.value)}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Tỉnh/Thành *
                  </label>
                  <select
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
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
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Hòn đảo *
                  </label>
                  <select
                    aria-describedby="pin-island-help"
                    aria-invalid={!selectedIsland}
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                    value={selectedIsland?.id ?? ""}
                    onChange={(e) => {
                      const nextIsland = islandExperience.find((island) => island.id === e.target.value);
                      if (nextIsland) {
                        handleSelectIsland(nextIsland);
                      }
                    }}
                  >
                    <option value="" disabled>
                      Chọn 1 trong 6 đảo
                    </option>
                    {islandExperience.map((island) => (
                      <option key={island.id} value={island.id}>
                        {island.name}
                      </option>
                    ))}
                  </select>
                  <p id="pin-island-help" className="text-[11px] font-semibold text-amber-700">
                    Bắt buộc chọn đảo trước khi xác nhận ghim.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Trường học *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Trường học của bạn"
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                    value={formSchool}
                    onChange={(e) => setFormSchool(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Ngành học mong muốn *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Khoa học máy tính, AI..."
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                    value={formMajor}
                    onChange={(e) => setFormMajor(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Lĩnh vực quan tâm
                  </label>
                  <input
                    type="text"
                    placeholder="UI/UX, An toàn thông tin..."
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[#014D2D] focus:outline-none"
                    value={formInterest}
                    onChange={(e) => setFormInterest(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pin-note" className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Ghi chú ghim *
                </label>
                <textarea
                  id="pin-note"
                  ref={pinNoteRef}
                  required
                  maxLength={MAX_PIN_NOTE_LENGTH}
                  rows={3}
                  aria-describedby="pin-note-help pin-note-counter pin-note-error"
                  aria-invalid={Boolean(pinNoteError)}
                  placeholder="Ví dụ: Mình mê AI, thích làm video và muốn tìm đồng đội cùng xây dự án xanh."
                  className={`min-h-28 w-full resize-none overflow-hidden rounded-[24px] border px-4 py-3 text-sm leading-relaxed transition-colors focus:outline-none ${
                    pinNoteError
                      ? "border-rose-300 bg-rose-50/60 focus:border-rose-400"
                      : "border-gray-200 focus:border-[#014D2D]"
                  }`}
                  value={formIntro}
                  onChange={(e) => {
                    setFormIntro(e.target.value);
                    if (pinNoteError && e.target.value.trim()) {
                      setPinNoteError(null);
                    }
                  }}
                />
                <div className="flex flex-col gap-1 text-[11px] text-gray-400 sm:flex-row sm:items-center sm:justify-between">
                  <span id="pin-note-help">Tối đa 150 ký tự để hiển thị đẹp trong pop-up.</span>
                  <span
                    id="pin-note-counter"
                    aria-live="polite"
                    className={formIntro.length >= 140 ? "font-bold text-amber-600" : ""}
                  >
                    {formIntro.length}/{MAX_PIN_NOTE_LENGTH}
                  </span>
                </div>
                <p
                  id="pin-note-error"
                  className={`text-xs font-semibold ${pinNoteError ? "text-rose-600" : "sr-only"}`}
                >
                  {pinNoteError ?? "Ghi chú ghim hợp lệ."}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={closePinDialog}
                    className="rounded-2xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={!canSubmitPin}
                    aria-disabled={!canSubmitPin}
                    title={pinSubmitBlockReason}
                    className="rounded-2xl bg-[#014D2D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0A5C36] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    {isSubmittingPin ? "Đang gửi..." : "Xác nhận ghim"}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
