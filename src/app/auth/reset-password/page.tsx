import { Suspense } from "react";
import { LoaderCircle } from "lucide-react";
import { ResetPasswordPage } from "@/features/auth/components/ResetPasswordPage";

export default function ResetPasswordRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
          <div className="w-full max-w-md rounded-4xl border border-border bg-card p-6 text-center shadow-card">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <LoaderCircle className="h-7 w-7 animate-spin" aria-hidden="true" />
            </div>
            <p className="mt-5 text-body-sm font-bold text-foreground">
              Đang chuẩn bị phiên khôi phục an toàn
            </p>
            <p className="mt-2 text-body-sm text-muted-foreground">
              Hệ thống đang xác thực liên kết và tải biểu mẫu đặt lại mật khẩu.
            </p>
          </div>
        </div>
      }
    >
      <ResetPasswordPage />
    </Suspense>
  );
}
