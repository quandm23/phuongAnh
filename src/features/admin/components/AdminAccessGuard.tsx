"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { getStoredAuthSession } from "@/services/auth/authService";
import { normalizeAdminRole, type AdminRole } from "@/features/admin/config/adminRoutes";

interface AdminAccessGuardProps {
  allowedRoles: AdminRole[];
  children: React.ReactNode;
}

export function AdminAccessGuard({ allowedRoles, children }: AdminAccessGuardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "allowed" | "denied">("checking");

  useEffect(() => {
    const session = getStoredAuthSession();

    if (!session) {
      router.replace("/auth/login?redirect=/admin/dashboard");
      return;
    }

    const role = normalizeAdminRole(session.user.role);
    setStatus(role && allowedRoles.includes(role) ? "allowed" : "denied");
  }, [allowedRoles, router]);

  if (status === "checking") {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center px-6 py-16">
        <div className="rounded-[24px] border border-emerald-100 bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto h-10 w-10 text-emerald-700" />
          <h1 className="mt-4 text-xl font-bold text-gray-950">Đang kiểm tra quyền truy cập</h1>
          <p className="mt-2 text-sm text-gray-500">Hệ thống đang xác thực vai trò quản trị của bạn.</p>
        </div>
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center px-6 py-16">
        <div className="rounded-[24px] border border-rose-100 bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
          <h1 className="mt-4 text-xl font-bold text-gray-950">Bạn không có quyền truy cập</h1>
          <p className="mt-2 text-sm text-gray-500">
            Trang này yêu cầu vai trò {allowedRoles.join(" hoặc ")}. Vui lòng đăng nhập bằng tài khoản phù hợp.
          </p>
          <button
            type="button"
            onClick={() => router.replace("/")}
            className="mt-6 rounded-2xl bg-[#014D2D] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36]"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
