"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingLoadingFallback() {
  return (
    <main className="bg-page-gradient px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <section className="mx-auto max-w-[1480px]">
        <div className="grid min-h-[420px] animate-pulse gap-6 rounded-hero border border-border bg-card/80 p-6 shadow-card lg:grid-cols-2 lg:p-6">
          <div className="space-y-5">
            <div className="h-8 w-48 rounded-full bg-primary-soft" />
            <div className="h-16 max-w-xl rounded-3xl bg-muted" />
            <div className="h-6 max-w-lg rounded-full bg-muted" />
            <div className="flex gap-3">
              <div className="h-11 w-36 rounded-xl bg-primary-soft" />
              <div className="h-11 w-36 rounded-xl bg-muted" />
            </div>
          </div>
          <div className="min-h-72 rounded-3xl bg-primary-soft/70" />
        </div>
      </section>
    </main>
  );
}

export function LandingErrorFallback({
  onRetry,
}: {
  onRetry: () => void;
}) {
  return (
    <main className="bg-page-gradient px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <section className="mx-auto flex min-h-[420px] max-w-[860px] items-center justify-center">
        <div className="w-full rounded-3xl border border-border bg-card p-6 text-center shadow-card sm:p-6">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-h4 font-semibold text-foreground">
            Trang chủ đang cần tải lại
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-body-sm leading-6 text-muted-foreground">
            Một phần nội dung cộng đồng tải chưa ổn định. Bản đồ và các trang khác vẫn hoạt động bình thường.
          </p>
          <Button
            type="button"
            onClick={onRetry}
            className="mt-6 rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active"
          >
            <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
            Tải lại trang chủ
          </Button>
        </div>
      </section>
    </main>
  );
}
