"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { m, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AuthMobileStepperProps {
  step: "intro" | "form";
  intro: ReactNode;
  form: ReactNode;
}

export function AuthMobileStepper({ step, intro, form }: AuthMobileStepperProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="lg:hidden">
      <div className="overflow-hidden">
        <m.div
          className="flex w-[200%]"
          animate={{ x: step === "intro" ? "0%" : "-50%" }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className={cn("w-1/2 shrink-0", step !== "intro" && "pointer-events-none")}
            aria-hidden={step !== "intro"}
          >
            {intro}
          </div>
          <div
            className={cn("w-1/2 shrink-0", step !== "form" && "pointer-events-none")}
            aria-hidden={step !== "form"}
          >
            {form}
          </div>
        </m.div>
      </div>
    </div>
  );
}

export function AuthMobileHeader({ onBack }: { onBack: () => void }) {
  return (
    <div className="mb-4 flex items-center">
      <AuthBackButton onClick={onBack} />
    </div>
  );
}

export function AuthContinueButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-5 border-t border-border bg-background/92 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
      <Button
        type="button"
        onClick={onClick}
        aria-label="Tiếp tục đến biểu mẫu tài khoản"
        className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover active:bg-primary-active"
      >
        Tiếp tục
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-foreground/15" aria-hidden="true">
          <ArrowRight className="h-4 w-4" />
        </span>
      </Button>
    </div>
  );
}

export function AuthBackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      aria-label="Quay lại phần giới thiệu"
      className="h-10 rounded-xl px-3 text-sm font-semibold text-primary hover:bg-primary-soft"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Quay lại
    </Button>
  );
}

export function AuthIntroPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6", className)}>
      {children}
    </div>
  );
}

export function AuthFormPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6", className)}>
      {children}
    </div>
  );
}
