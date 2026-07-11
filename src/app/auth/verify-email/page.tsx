"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { verifyEmailWithToken } from "@/services/auth/authService";
import { LoaderCircle, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMessage("Liên kết xác minh không hợp lệ (thiếu mã token).");
      return;
    }

    let isMounted = true;
    const verificationToken = token;

    async function triggerVerification() {
      try {
        await verifyEmailWithToken(verificationToken);
        if (isMounted) {
          setStatus("success");
        }
      } catch (error: unknown) {
        if (isMounted) {
          setStatus("error");
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Không thể kết nối đến máy chủ xác minh.",
          );
        }
      }
    }

    triggerVerification();

    return () => {
      isMounted = false;
    };
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f4ee] px-4 text-gray-800">
      <div className="w-full max-w-md rounded-[28px] border border-emerald-100 bg-white/95 p-8 text-center shadow-lg">
        
        {status === "loading" && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-emerald-50 text-[#014D2D]">
              <LoaderCircle className="h-7 w-7 animate-spin" />
            </div>
            <h1 className="mt-6 text-xl font-bold text-gray-900">Xác thực tài khoản</h1>
            <p className="mt-2 text-sm text-gray-500">
              Vui lòng chờ trong giây lát. Hệ thống đang tiến hành xác minh địa chỉ email của bạn...
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-6 text-xl font-bold text-gray-900">Xác thực thành công!</h1>
            <p className="mt-2 text-sm text-gray-500">
              Địa chỉ email của bạn đã được xác nhận. Tài khoản của bạn đã sẵn sàng hoạt động.
            </p>
            <Link
              href="/auth/login"
              className="mt-6 inline-flex w-full justify-center rounded-xl bg-[#014D2D] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#013c23] transition-all"
            >
              Đăng nhập ngay
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-rose-50 text-rose-600">
              <XCircle className="h-8 w-8" />
            </div>
            <h1 className="mt-6 text-xl font-bold text-gray-900">Xác thực thất bại</h1>
            <p className="mt-2 text-sm text-rose-500 font-medium text-center">
              {errorMessage}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Mã xác thực của bạn có thể đã hết hạn hoặc đã được sử dụng trước đó.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <Link
                href="/auth/login"
                className="inline-flex w-full justify-center rounded-xl bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition-all"
              >
                Quay lại Đăng nhập
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f4ee] px-4 text-gray-800">
          <div className="w-full max-w-md rounded-[28px] border border-emerald-100 bg-white/95 p-8 text-center shadow-lg">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-emerald-50 text-[#014D2D]">
              <LoaderCircle className="h-7 w-7 animate-spin" />
            </div>
            <p className="mt-5 text-sm font-semibold text-gray-900">Đang chuẩn bị xác thực tài khoản</p>
            <p className="mt-2 text-sm text-gray-500">
              Hệ thống đang khởi tạo phiên xác minh email bảo mật.
            </p>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
