import { ResetPasswordPage } from "@/features/auth/components/ResetPasswordPage";
import { Suspense } from "react";
import { LoaderCircle } from "lucide-react";

export default function ResetPasswordRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f4ee] px-4 text-gray-800">
          <div className="w-full max-w-md rounded-[28px] border border-emerald-100 bg-white/95 p-8 text-center shadow-lg">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-emerald-50 text-[#014D2D]">
              <LoaderCircle className="h-7 w-7 animate-spin" />
            </div>
            <p className="mt-5 text-sm font-semibold text-gray-900">Đang chuẩn bị phiên khôi phục an toàn</p>
            <p className="mt-2 text-sm text-gray-500">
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
