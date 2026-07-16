"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  Calendar,
  ChevronDown,
  Clock3,
  Compass,
  Headphones,
  Image as ImageIcon,
  Info,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Search,
  Shield,
  Sparkles,
  Star,
  User,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { Scholar } from "@/types/app";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { ThemeToggle } from "@/shared/components/ThemeToggle";
import { cn } from "@/lib/utils";
import { panelPreset, revealTransition } from "@/lib/motion";

interface NavbarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout?: () => Promise<void> | void;
  currentUser: Scholar | null;
  pendingCount: number;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

const NAV_ITEMS = [
  { id: "landing", label: "Trang chủ", icon: Compass, hint: "Tổng quan cộng đồng" },
  { id: "map", label: "Tinh Hoa Map", icon: MapPin, hint: "Khám phá 6 đảo" },
  { id: "events", label: "Sự kiện", icon: Calendar, hint: "Lịch hoạt động" },
  { id: "time-capsule", label: "Time Capsule", icon: Clock3, hint: "Lưu giữ kỷ niệm" },
  { id: "podcasts", label: "YOU RADIO", icon: Headphones, hint: "Podcast cộng đồng" },
  { id: "gallery", label: "Thư viện", icon: ImageIcon, hint: "Ảnh và video" },
  { id: "about", label: "Về chúng tôi", icon: Info, hint: "Câu chuyện dự án" },
  { id: "contact", label: "Liên hệ", icon: MessageSquare, hint: "Kênh hỗ trợ" },
];

const ADMIN_ITEM = { id: "admin", label: "Quản trị", icon: Shield, hint: "Không gian điều hành" };

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Navbar({
  activeView,
  onNavigate,
  onLogout,
  currentUser,
  pendingCount,
  mobileOpen,
  onToggleMobile,
}: NavbarProps) {
  const shouldReduceMotion = useReducedMotion();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [avatarOpen, setAvatarOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const searchableItems = useMemo(() => [...NAV_ITEMS, ADMIN_ITEM], []);
  const searchResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return searchableItems.slice(0, 5);
    }

    return searchableItems.filter((item) =>
      `${item.label} ${item.hint}`.toLowerCase().includes(normalized),
    );
  }, [query, searchableItems]);

  const openSearch = () => {
    setSearchOpen(true);
    window.setTimeout(() => searchInputRef.current?.focus(), 30);
  };

  const handleSearchNavigate = (view: string) => {
    setQuery("");
    setSearchOpen(false);
    onNavigate(view);
  };

  const handleLogout = async () => {
    setAvatarOpen(false);
    await onLogout?.();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/90 shadow-xs backdrop-blur-xl">
      <div className="mx-auto flex h-[52px] max-w-[1480px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate("landing")}
          className="group flex shrink-0 cursor-pointer select-none items-center gap-2 rounded-xl p-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
          aria-label="Về trang chủ YOU BELONG"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-primary-soft text-primary shadow-xs transition-transform duration-normal ease-premium group-hover:scale-[1.03]">
            <Star className="h-3.5 w-3.5 fill-primary text-primary" aria-hidden="true" />
          </div>
          <div className="hidden w-[96px] shrink-0 text-left leading-none md:block">
            <span className="block whitespace-nowrap text-xs font-semibold tracking-tight text-foreground">
              YOU BELONG
            </span>
            <span className="mt-0.5 block whitespace-nowrap text-eyebrow font-semibold uppercase tracking-wide text-primary">
              Tinh Hoa Map
            </span>
          </div>
        </button>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <Button
                key={item.id}
                variant={isActive ? "default" : "ghost"}
                size="sm"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "!min-h-0 h-8 cursor-pointer gap-1.5 rounded-lg px-2 text-xs font-semibold transition-all duration-normal ease-premium",
                  isActive
                    ? "border border-border bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-primary-soft hover:text-primary",
                )}
              >
                <Icon className="h-3 w-3" aria-hidden="true" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
          <div className="relative">
            <Button
              type="button"
              variant="outline"
              onClick={openSearch}
              className="!min-h-0 h-8 w-[152px] justify-start gap-1.5 rounded-lg border-border bg-card px-2.5 text-xs font-medium text-muted-foreground shadow-xs hover:bg-primary-soft hover:text-primary 2xl:w-[184px]"
              aria-label="Mở tìm kiếm toàn cục"
              aria-expanded={searchOpen}
              aria-controls="global-search-panel"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Tìm nhanh
            </Button>

            <AnimatePresence>
              {searchOpen && (
                <m.div
                  id="global-search-panel"
                  role="dialog"
                  aria-modal="false"
                  aria-label="Tìm kiếm toàn cục"
                  {...(shouldReduceMotion ? {} : panelPreset)}
                  className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-card 2xl:w-[360px]"
                >
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" aria-hidden="true" />
                    <Input
                      ref={searchInputRef}
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          setSearchOpen(false);
                        }
                      }}
                      placeholder="Tìm trang, bản đồ, sự kiện..."
                      className="h-10 rounded-xl border-border bg-background pl-10"
                    />
                  </div>
                  <div className="mt-3 space-y-1" role="listbox" aria-label="Kết quả tìm kiếm">
                    {searchResults.length > 0 ? (
                      searchResults.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSearchNavigate(item.id)}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                            role="option"
                            aria-selected={false}
                          >
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary-soft text-primary">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span>
                              <span className="block text-body-sm font-semibold text-foreground">{item.label}</span>
                              <span className="block text-caption text-muted-foreground">{item.hint}</span>
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <p className="rounded-xl bg-muted px-4 py-3 text-body-sm font-semibold text-muted-foreground">
                        Không tìm thấy mục phù hợp.
                      </p>
                    )}
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>

          <ThemeToggle />
          <NotificationBell enabled={Boolean(currentUser)} />

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onNavigate("admin")}
            className={cn(
              "relative cursor-pointer rounded-xl border border-transparent text-muted-foreground hover:border-border hover:bg-primary-soft hover:text-primary",
              activeView === "admin" && "border-border bg-primary-soft text-primary shadow-xs",
            )}
            aria-label="Mở cổng quản trị"
            title="Mở cổng quản trị"
            aria-current={activeView === "admin" ? "page" : undefined}
          >
            <Shield className="h-5 w-5" aria-hidden="true" />
            {pendingCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-caption font-bold text-destructive-foreground ring-2 ring-card">
                {pendingCount}
              </span>
            )}
          </Button>

          {currentUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAvatarOpen((value) => !value)}
                aria-label={`Mở menu tài khoản của ${currentUser.name}`}
                aria-expanded={avatarOpen}
                aria-controls="avatar-menu"
                className={cn(
                  "flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-card p-1 pr-2.5 shadow-xs transition-all hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35",
                  avatarOpen && "bg-primary-soft",
                )}
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                  />
                  <AvatarFallback>{initials(currentUser.name)}</AvatarFallback>
                </Avatar>
                <span className="max-w-[96px] truncate text-caption font-bold text-foreground">
                  {currentUser.name}
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {avatarOpen && (
                  <m.div
                    id="avatar-menu"
                    role="menu"
                    {...(shouldReduceMotion ? {} : panelPreset)}
                    className="absolute right-0 top-12 z-50 w-72 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-card"
                  >
                    <div className="rounded-xl border border-border bg-background p-3">
                      <p className="text-body-sm font-semibold text-foreground">{currentUser.name}</p>
                      <p className="mt-1 truncate text-caption text-muted-foreground">{currentUser.email}</p>
                    </div>
                    <div className="mt-2 space-y-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAvatarOpen(false);
                          onNavigate("dashboard");
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-body-sm font-semibold text-foreground transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                      >
                        <User className="h-4 w-4 text-primary" aria-hidden="true" />
                        Hồ sơ cá nhân
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-body-sm font-semibold text-destructive transition hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Đăng xuất
                      </button>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
          <Button
            onClick={() => onNavigate("auth")}
            className="!min-h-0 h-8 cursor-pointer gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover active:bg-primary-active"
          >
            <User className="h-3 w-3" aria-hidden="true" />
            Đăng nhập
          </Button>
          )}
        </div>

        <div className="flex items-center gap-1.5 lg:hidden">
          <ThemeToggle />
          <NotificationBell enabled={Boolean(currentUser)} />
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleMobile}
            className="cursor-pointer rounded-xl"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            title={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
          >
            {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={shouldReduceMotion ? undefined : revealTransition}
            id="mobile-navigation"
            className="overflow-hidden border-t border-border bg-card lg:hidden"
          >
            <div className="mx-auto max-w-[760px] space-y-3 px-4 py-4">
              <div className="rounded-3xl border border-border bg-background/80 p-3 shadow-xs backdrop-blur">
                <div className="mb-3 flex items-center gap-2 px-2 text-eyebrow font-semibold uppercase tracking-wide text-primary">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Điều hướng nhanh
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {[...NAV_ITEMS, ADMIN_ITEM].map((item) => {
                    const Icon = item.icon;
                    const isActive = activeView === item.id;

                    return (
                      <Button
                        key={item.id}
                        variant={isActive ? "default" : "ghost"}
                        onClick={() => onNavigate(item.id)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "!min-h-0 h-auto min-h-[42px] w-full cursor-pointer justify-start gap-2 rounded-2xl px-3 py-2 text-left text-sm font-semibold shadow-none",
                          isActive
                            ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                            : "bg-card/90 text-muted-foreground hover:bg-primary-soft hover:text-primary",
                        )}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="min-w-0 leading-tight">
                          <span className="block truncate">{item.label}</span>
                          <span className={cn("mt-0.5 block truncate text-xs font-medium", isActive ? "text-primary-foreground/85" : "text-muted-foreground")}>
                            {item.hint}
                          </span>
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {currentUser ? (
                <div className="rounded-3xl border border-border bg-card p-3 shadow-xs">
                  <button
                    type="button"
                    onClick={() => onNavigate("dashboard")}
                    className="flex w-full items-center gap-2.5 rounded-xl p-3 text-left transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        referrerPolicy="no-referrer"
                      />
                      <AvatarFallback>{initials(currentUser.name)}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body-sm font-semibold text-foreground">{currentUser.name}</span>
                      <span className="block truncate text-caption text-muted-foreground">{currentUser.email}</span>
                    </span>
                  </button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLogout}
                    className="mt-2 h-10 w-full rounded-xl border-destructive/20 text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                    Đăng xuất
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => onNavigate("auth")}
                  className="!min-h-0 h-10 w-full cursor-pointer justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover active:bg-primary-active"
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  Đăng nhập học giả
                </Button>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
