"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Calendar,
  Clock3,
  Compass,
  Headphones,
  Image as ImageIcon,
  Info,
  MapPin,
  Menu,
  MessageSquare,
  Shield,
  Star,
  User,
  X,
} from "lucide-react";
import type { Scholar } from "@/types/app";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { ThemeToggle } from "@/shared/components/ThemeToggle";
import { cn } from "@/lib/utils";

interface NavbarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  currentUser: Scholar | null;
  pendingCount: number;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

const NAV_ITEMS = [
  { id: "landing", label: "Trang chủ", icon: Compass },
  { id: "map", label: "Tinh Hoa Map", icon: MapPin },
  { id: "events", label: "Sự kiện", icon: Calendar },
  { id: "time-capsule", label: "Time Capsule", icon: Clock3 },
  { id: "podcasts", label: "YOU RADIO", icon: Headphones },
  { id: "gallery", label: "Thư viện", icon: ImageIcon },
  { id: "about", label: "Về chúng tôi", icon: Info },
  { id: "contact", label: "Liên hệ", icon: MessageSquare },
];

const ADMIN_ITEM = { id: "admin", label: "Quản trị", icon: Shield };

export function Navbar({
  activeView,
  onNavigate,
  currentUser,
  pendingCount,
  mobileOpen,
  onToggleMobile,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-card/88 shadow-sm shadow-slate-950/[0.03] backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1480px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <button
          type="button"
          onClick={() => onNavigate("landing")}
          className="group flex cursor-pointer select-none items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/18 transition-transform group-hover:scale-[1.03]">
            <Star className="h-5 w-5 fill-secondary text-secondary" />
          </div>
          <div className="text-left leading-none">
            <span className="block text-[15px] font-black tracking-tight text-foreground">
              YOU BELONG
            </span>
            <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">
              Tinh Hoa Map
            </span>
          </div>
        </button>

        <nav className="hidden items-center gap-1.5 lg:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <Button
                key={item.id}
                variant={isActive ? "default" : "ghost"}
                size="sm"
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "cursor-pointer gap-2 rounded-xl px-3.5 text-[13px] font-bold",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/15"
                    : "text-muted-foreground hover:bg-emerald-50/80 hover:text-primary dark:hover:bg-emerald-500/10",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle />
          <NotificationBell enabled={Boolean(currentUser)} />

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onNavigate("admin")}
            className={cn(
              "relative cursor-pointer rounded-2xl border border-transparent text-muted-foreground hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700",
              activeView === "admin" && "border-amber-200 bg-amber-50 text-amber-700 shadow-sm",
            )}
            aria-label="Mở cổng quản trị"
            title="Mở cổng quản trị"
          >
            <Shield className="h-5 w-5" />
            {pendingCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary px-1 text-[9px] font-black text-secondary-foreground ring-2 ring-card">
                {pendingCount}
              </span>
            )}
          </Button>

          {currentUser ? (
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-full border p-1.5 pr-4 transition-all",
                activeView === "dashboard"
                  ? "border-primary/30 bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:border-primary/20 hover:bg-muted/70",
              )}
            >
              <div className="relative">
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                  />
                  <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                </Avatar>
                {currentUser.badge && (
                  <div className="absolute -bottom-0.5 -right-0.5 rounded-full border border-card bg-secondary p-0.5 text-secondary-foreground">
                    <Star className="h-2 w-2 fill-current" />
                  </div>
                )}
              </div>
              <div className="text-left">
                <span className="block max-w-[116px] truncate text-[11px] font-bold text-foreground">
                  {currentUser.name}
                </span>
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Hồ sơ học giả
                </span>
              </div>
            </button>
          ) : (
            <Button
              onClick={() => onNavigate("auth")}
              className="cursor-pointer gap-2 rounded-2xl px-5 text-[13px]"
            >
              <User className="h-4 w-4" />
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
            className="cursor-pointer rounded-2xl"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            title={mobileOpen ? "Đóng menu" : "Mở menu"}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-border bg-card lg:hidden"
          >
            <div className="space-y-2 px-5 py-4">
              {[...NAV_ITEMS, ADMIN_ITEM].map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;

                return (
                  <Button
                    key={item.id}
                    variant={isActive ? "default" : "ghost"}
                    onClick={() => onNavigate(item.id)}
                    className={cn(
                      "h-auto w-full cursor-pointer justify-start gap-2.5 rounded-2xl py-3 text-left text-sm font-bold",
                      !isActive && "text-muted-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                );
              })}

              <div className="mt-2 border-t border-border pt-4">
                {currentUser ? (
                  <Button
                    variant="outline"
                    onClick={() => onNavigate("dashboard")}
                    className="h-auto w-full cursor-pointer justify-start gap-2.5 rounded-2xl py-3 text-left text-sm font-bold text-primary"
                  >
                    <Avatar className="h-6 w-6">
                      <AvatarImage
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        referrerPolicy="no-referrer"
                      />
                      <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>Trang cá nhân: {currentUser.name}</span>
                  </Button>
                ) : (
                  <Button
                    onClick={() => onNavigate("auth")}
                    className="h-auto w-full cursor-pointer justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
                  >
                    <User className="h-4 w-4" />
                    Đăng nhập học giả
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
