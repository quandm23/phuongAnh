"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-6 py-16">
      <section className="rounded-[28px] border border-rose-100 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-rose-500">
          Lỗi hệ thống
        </p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-950">
          Không thể tải dữ liệu lúc này
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-500">
          Vui lòng thử lại. Nếu lỗi tiếp tục xảy ra, kiểm tra kết nối hệ thống và phiên đăng nhập.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-2xl bg-[#014D2D] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5C36]"
        >
          Thử lại
        </button>
      </section>
    </main>
  );
}
