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
      <section className="rounded-3xl border border-destructive/20 bg-card p-6 text-center shadow-sm">
        <p className="text-caption font-bold uppercase tracking-eyebrow text-destructive">
          Lỗi hệ thống
        </p>
        <h1 className="mt-3 text-h3 font-bold tracking-title text-foreground">
          Không thể tải dữ liệu lúc này
        </h1>
        <p className="mt-3 text-body-sm leading-relaxed text-muted-foreground">
          Vui lòng thử lại. Nếu lỗi tiếp tục xảy ra, kiểm tra kết nối hệ thống và phiên đăng nhập.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-xl bg-primary px-5 py-3 text-body-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Thử lại
        </button>
      </section>
    </main>
  );
}
