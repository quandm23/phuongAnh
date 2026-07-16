"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Footer } from "@/shared/components/Footer";
import { Navbar } from "@/shared/components/Navbar";
import { useAppContext } from "@/providers/AppContext";
import type { ChildrenProps } from "@/types/app";
import { cn } from "@/lib/utils";

export function RootLayoutShell({ children }: ChildrenProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, pendingCount, handleLogout } = useAppContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  let activeView = "landing";
  if (pathname === "/map") activeView = "map";
  else if (pathname === "/events") activeView = "events";
  else if (pathname === "/time-capsule") activeView = "time-capsule";
  else if (pathname === "/podcasts") activeView = "podcasts";
  else if (pathname === "/gallery") activeView = "gallery";
  else if (pathname === "/about") activeView = "about";
  else if (pathname === "/contact") activeView = "contact";
  else if (pathname === "/auth/login") activeView = "auth";
  else if (pathname === "/dashboard") activeView = "dashboard";
  else if (pathname.startsWith("/admin")) activeView = "admin";

  const handleNavigate = (view: string) => {
    setMobileMenuOpen(false);
    if (view === "landing") {
      router.push("/");
    } else if (view === "auth") {
      router.push("/auth/login");
    } else {
      router.push(`/${view}`);
    }
  };

  const isResetPassword = pathname.startsWith("/auth/reset-password");
  const isAdminRoute = pathname.startsWith("/admin");
  const showGlobalShell = !isResetPassword && !isAdminRoute;

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      {showGlobalShell && (
        <Navbar
          activeView={activeView}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          currentUser={currentUser}
          pendingCount={pendingCount}
          mobileOpen={mobileMenuOpen}
          onToggleMobile={() => setMobileMenuOpen(!mobileMenuOpen)}
        />
      )}
      <main className={cn("w-full flex-grow", showGlobalShell && "py-8")}>
        {children}
      </main>
      {showGlobalShell && <Footer onNavigate={handleNavigate} />}
    </div>
  );
}
