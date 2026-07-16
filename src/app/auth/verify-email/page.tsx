"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { m } from "motion/react";
import { ArrowRight, CheckCircle2, LoaderCircle, MailCheck, XCircle } from "lucide-react";
import { panelPreset } from "@/lib/motion";
import { verifyEmailWithToken } from "@/services/auth/authService";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMessage("Liên kết xác minh không hợp lệ vì thiếu mã token.");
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
    <AuthStatusShell>
      {status === "loading" && (
        <StatusCard
          tone="blue"
          icon={<LoaderCircle className="h-8 w-8 animate-spin" aria-hidden="true" />}
          eyebrow="Đang xác minh"
          title="Chúng mình đang kiểm tra email của bạn"
          description="Vui lòng chờ trong giây lát. Hệ thống đang xác minh địa chỉ email để kích hoạt tài khoản YOU BELONG."
        />
      )}

      {status === "success" && (
        <StatusCard
          tone="success"
          icon={<CheckCircle2 className="h-8 w-8" aria-hidden="true" />}
          eyebrow="Xác minh thành công"
          title="Email đã được xác nhận"
          description="Tài khoản của bạn đã sẵn sàng hoạt động. Hãy đăng nhập để hoàn thiện hồ sơ học giả và bắt đầu kết nối."
          action={
            <Link
              href="/auth/login"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-body-sm font-semibold text-primary-foreground shadow-card transition hover:bg-primary-hover active:bg-primary-active focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/35"
            >
              Đăng nhập ngay
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          }
        />
      )}

      {status === "error" && (
        <StatusCard
          tone="red"
          icon={<XCircle className="h-8 w-8" aria-hidden="true" />}
          eyebrow="Xác minh thất bại"
          title="Liên kết chưa thể xác minh"
          description={errorMessage}
          helper="Mã xác thực có thể đã hết hạn hoặc đã được sử dụng trước đó."
          action={
            <Link
              href="/auth/login"
              className="inline-flex h-[52px] w-full items-center justify-center rounded-2xl border border-border bg-card px-5 text-body font-bold text-primary shadow-xs transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
            >
              Quay lại đăng nhập
            </Link>
          }
        />
      )}
    </AuthStatusShell>
  );
}

function AuthStatusShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground">
      <div className="pointer-events-none absolute left-0 top-0 h-72 w-72 rounded-full bg-secondary-soft/70 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-primary-soft/80 blur-3xl" aria-hidden="true" />
      {children}
    </main>
  );
}

interface StatusCardProps {
  tone: "blue" | "success" | "red";
  icon: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  helper?: string;
  action?: ReactNode;
}

function StatusCard({ tone, icon, eyebrow, title, description, helper, action }: StatusCardProps) {
  const toneClassName = {
    blue: "bg-primary-soft text-primary",
    success: "bg-success/10 text-success",
    red: "bg-destructive/10 text-destructive",
  }[tone];

  return (
    <m.section
      {...panelPreset}
      className="relative w-full max-w-md rounded-hero border border-border bg-card p-6 text-center shadow-card"
      aria-live={tone === "blue" ? "polite" : "assertive"}
    >
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-border bg-background shadow-card">
        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${toneClassName}`}>
          {icon}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">
          {eyebrow}
        </p>
        <h1 className="text-h3 text-foreground">{title}</h1>
        <p className="text-body-sm text-muted-foreground">{description}</p>
        {helper ? <p className="text-caption font-semibold text-muted-foreground">{helper}</p> : null}
      </div>

      <div className="mt-7">
        {action ?? (
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-primary-soft px-4 py-2 text-body-sm font-bold text-primary">
            <MailCheck className="h-4 w-4" aria-hidden="true" />
            Đang xử lý bảo mật
          </div>
        )}
      </div>
    </m.section>
  );
}

export default function VerifyEmailRoute() {
  return (
    <Suspense
      fallback={
        <AuthStatusShell>
          <StatusCard
            tone="blue"
            icon={<LoaderCircle className="h-8 w-8 animate-spin" aria-hidden="true" />}
            eyebrow="Đang chuẩn bị"
            title="Khởi tạo phiên xác minh"
            description="Hệ thống đang chuẩn bị phiên xác minh email bảo mật."
          />
        </AuthStatusShell>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
