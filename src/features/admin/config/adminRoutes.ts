import type { AdminTab } from "@/features/admin/components/AdminPanel";

export type AdminRole = "ADMIN" | "MODERATOR" | "ORGANIZER";

export interface AdminRouteConfig {
  tab: AdminTab;
  path: string;
  allowedRoles: AdminRole[];
}

export const ADMIN_ROUTES: Record<AdminTab, AdminRouteConfig> = {
  overview: {
    tab: "overview",
    path: "/admin/dashboard",
    allowedRoles: ["ADMIN", "MODERATOR"],
  },
  verification: {
    tab: "verification",
    path: "/admin/verification",
    allowedRoles: ["ADMIN", "MODERATOR"],
  },
  scholars: {
    tab: "scholars",
    path: "/admin/scholars",
    allowedRoles: ["ADMIN", "MODERATOR"],
  },
  events: {
    tab: "events",
    path: "/admin/events",
    allowedRoles: ["ADMIN", "ORGANIZER"],
  },
  export: {
    tab: "export",
    path: "/admin/export",
    allowedRoles: ["ADMIN"],
  },
  cycles: {
    tab: "cycles",
    path: "/admin/cycles",
    allowedRoles: ["ADMIN"],
  },
  islands: {
    tab: "islands",
    path: "/admin/islands",
    allowedRoles: ["ADMIN"],
  },
  pins: {
    tab: "pins",
    path: "/admin/pins",
    allowedRoles: ["ADMIN", "MODERATOR"],
  },
  insights: {
    tab: "insights",
    path: "/admin/insights",
    allowedRoles: ["ADMIN"],
  },
};

export function getAdminRoutePath(tab: AdminTab) {
  return ADMIN_ROUTES[tab].path;
}

export function normalizeAdminRole(role: string | undefined): AdminRole | null {
  const normalizedRole = role?.trim().replace(/^ROLE_/, "").toUpperCase();
  return normalizedRole === "ADMIN" || normalizedRole === "MODERATOR" || normalizedRole === "ORGANIZER"
    ? normalizedRole
    : null;
}

export function canAccessAdminRoute(tab: AdminTab, role: string | undefined) {
  const normalizedRole = normalizeAdminRole(role);
  return Boolean(normalizedRole && ADMIN_ROUTES[tab].allowedRoles.includes(normalizedRole));
}
