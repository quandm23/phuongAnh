"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { getStoredAuthSession } from "@/services/auth/authService";
import { useAuthStore } from "@/services/auth/authStore";
import { normalizeAdminRole, type AdminRole } from "@/features/admin/config/adminRoutes";

interface AdminAccessGuardProps {
  allowedRoles: AdminRole[];
  children: React.ReactNode;
}

export function AdminAccessGuard({ allowedRoles, children }: AdminAccessGuardProps) {
  const router = useRouter();
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const authUser = useAuthStore((state) => state.authUser);
  const [status, setStatus] = useState<"checking" | "allowed" | "denied">("checking");

  useEffect(() => {
    if (isAuthLoading) {
      setStatus("checking");
      return;
    }

    const session = getStoredAuthSession();

    if (!session) {
      router.replace("/auth/login?redirect=/admin/dashboard");
      return;
    }

    const role = normalizeAdminRole(session.user.role);
    setStatus(role && allowedRoles.includes(role) ? "allowed" : "denied");
  }, [allowedRoles, authUser, isAuthLoading, router]);

  if (status === "checking") {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center px-6 py-16">
        <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
          <ShieldCheck className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-4 text-h4 font-bold text-foreground">Đang kiểm tra quyền truy cập</h1>
          <p className="mt-2 text-body-sm text-muted-foreground">Hệ thống đang xác thực vai trò quản trị của bạn.</p>
        </div>
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center px-6 py-16">
        <div className="rounded-2xl border border-destructive/20 bg-card p-6 text-center shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
          <h1 className="mt-4 text-h4 font-bold text-foreground">Bạn không có quyền truy cập</h1>
          <p className="mt-2 text-body-sm text-muted-foreground">
            Trang này yêu cầu vai trò {allowedRoles.join(" hoặc ")}. Vui lòng đăng nhập bằng tài khoản phù hợp.
          </p>
          <button
            type="button"
            onClick={() => router.replace("/")}
            className="mt-6 rounded-xl bg-primary px-6 py-3 text-body-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active focus-visible:ring-primary/35"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
