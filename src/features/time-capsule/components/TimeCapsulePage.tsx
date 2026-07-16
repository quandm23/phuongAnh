"use client";

import { useMemo, useState } from "react";
import { m, useReducedMotion } from "motion/react";
import { CalendarDays, Clock3, HeartHandshake, LoaderCircle, Mail, Send, Sparkles, Stars, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCancelTimeCapsule,
  useCreateTimeCapsule,
  useMyTimeCapsules,
} from "@/features/time-capsule/hooks/useTimeCapsuleQueries";
import { slidePreset, withMotionDelay } from "@/lib/motion";
import type { TimeCapsuleStatus } from "@/services/time-capsule/timeCapsuleService";

function defaultDeliverDate() {
  const now = new Date();
  const septemberFifth = new Date(now.getFullYear(), 8, 5);
  const target = septemberFifth >= now ? septemberFifth : new Date(now.getFullYear() + 1, 8, 5);
  return target.toISOString().slice(0, 10);
}

const STATUS_LABEL: Record<TimeCapsuleStatus, string> = {
  SCHEDULED: "Ðang ch? g?i",
  SENT: "Ðã g?i",
  CANCELLED: "Ðã h?y",
  FAILED: "G?i th?t b?i",
};

function getStatusStyle(status: TimeCapsuleStatus) {
  switch (status) {
    case "SENT":
      return "border-info/25 bg-info/10 text-info";
    case "CANCELLED":
      return "border-border bg-muted text-muted-foreground";
    case "FAILED":
      return "border-destructive/25 bg-destructive/10 text-destructive";
    default:
      return "border-primary/20 bg-primary-soft text-primary";
  }
}

export function TimeCapsulePage() {
  const capsulesQuery = useMyTimeCapsules();
  const createMutation = useCreateTimeCapsule();
  const cancelMutation = useCancelTimeCapsule();
  const shouldReduceMotion = useReducedMotion();
  const [recipientEmail, setRecipientEmail] = useState("");
  const [message, setMessage] = useState("");
  const [deliverOn, setDeliverOn] = useState(defaultDeliverDate);

  const remainingCharacters = 1000 - message.length;
  const canSubmit = message.trim().length > 0 && remainingCharacters >= 0 && deliverOn;

  const sortedCapsules = useMemo(
    () => [...(capsulesQuery.data ?? [])].sort((a, b) => a.deliverOn.localeCompare(b.deliverOn)),
    [capsulesQuery.data],
  );

  const handleSubmit = async () => {
    if (!canSubmit) {
      return;
    }

    try {
      await createMutation.mutateAsync({
        recipientEmail: recipientEmail.trim() || null,
        message: message.trim(),
        deliverOn,
      });
      setRecipientEmail("");
      setMessage("");
      toast.success("Time Capsule dã du?c lên l?ch g?i.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không th? t?o Time Capsule.");
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      toast.success("Ðã h?y Time Capsule.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không th? h?y Time Capsule.");
    }
  };

  const reveal = shouldReduceMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 } };

  return (
    <main className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute left-[-10rem] top-16 h-80 w-80 rounded-full bg-primary-soft/70 blur-3xl" />
      <div className="pointer-events-none absolute right-[-12rem] top-80 h-96 w-96 rounded-full bg-info-soft/70 blur-3xl" />

      <div className="relative mx-auto max-w-[1320px] space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <m.section
        {...reveal}
        transition={shouldReduceMotion ? undefined : slidePreset.transition}
        className="relative overflow-hidden rounded-hero border border-border bg-card p-6 shadow-card md:p-6"
      >
        <div className="pointer-events-none absolute right-[-80px] top-[-80px] h-64 w-64 rounded-full bg-info-soft blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-90px] left-[-90px] h-56 w-56 rounded-full bg-primary-soft blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-4 py-2 text-caption font-bold uppercase tracking-eyebrow text-primary shadow-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Time Capsule
            </span>
            <h1 className="text-h2 font-bold tracking-title text-foreground md:text-display">
              Vi?t m?t buu thi?p nh? cho tuong lai.
            </h1>
            <p className="text-body-sm leading-relaxed text-muted-foreground md:text-body">
              Gi? l?i c?m xúc hôm nay, ch?n m?t ngày d?c bi?t và d? YOU BELONG nh?c b?n r?ng hành trình này luôn có c?ng d?ng Tinh Hoa d?ng hành.
            </p>
            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              {[
                { label: "Ký ?c", value: "Gi? l?i kho?nh kh?c hôm nay" },
                { label: "Hy v?ng", value: "G?i l?i nh?n d?n ngày mai" },
                { label: "Thu?c v?", value: "Luôn có c?ng d?ng bên c?nh" },
              ].map((item, index) => (
                <m.div
                  key={item.label}
                  {...(shouldReduceMotion ? {} : withMotionDelay(slidePreset, 0.06 + Math.min(index * 0.025, 0.12)))}
                  className="rounded-3xl border border-border bg-primary-soft/35 p-4"
                >
                  <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">{item.label}</p>
                  <p className="mt-2 text-body-sm font-semibold leading-relaxed text-muted-foreground">{item.value}</p>
                </m.div>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute inset-0 rotate-3 rounded-hero bg-primary-soft" />
            <div className="relative rounded-hero border border-border bg-card p-5 shadow-card">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-primary text-primary-foreground">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </div>
                <Stars className="h-6 w-6 text-primary" aria-hidden="true" />
              </div>
              <p className="mt-8 text-caption font-bold tracking-eyebrow text-muted-foreground">G?i d?n tuong lai</p>
              <p className="mt-3 text-h3 font-bold leading-tight tracking-title text-foreground">
                “Mình dã di xa hon mình t?ng nghi.”
              </p>
              <div className="mt-6 rounded-3xl bg-info-soft/55 p-4 text-body-sm font-semibold leading-relaxed text-muted-foreground">
                M?t l?i nh?n nh? nhàng có th? tr? thành di?m t?a vào dúng ngày b?n c?n.
              </div>
            </div>
          </div>
        </div>
      </m.section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_440px]">
        <m.div
          {...reveal}
          transition={shouldReduceMotion ? undefined : withMotionDelay(slidePreset, 0.05).transition}
          className="rounded-4xl border border-border bg-card p-5 shadow-card md:p-6"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">T?o buu thi?p</p>
              <h2 className="text-h4 font-bold text-foreground">G?i l?i nh?n d?n tuong lai</h2>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <label className="block">
              <span className="text-body-sm font-bold text-muted-foreground">Email nh?n</span>
              <Input
                value={recipientEmail}
                onChange={(event) => setRecipientEmail(event.target.value)}
                placeholder="Ð? tr?ng d? g?i t?i email tài kho?n"
                className="mt-2 h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card"
              />
              <span className="mt-2 block text-caption font-semibold text-muted-foreground">
                B?n có th? g?i cho chính mình ho?c m?t email mu?n nh?n l?i nh?n.
              </span>
            </label>

            <label className="block">
              <span className="text-body-sm font-bold text-muted-foreground">Ngày g?i</span>
              <Input
                type="date"
                value={deliverOn}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(event) => setDeliverOn(event.target.value)}
                className="mt-2 h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card"
              />
            </label>

            <label className="block">
              <span className="text-body-sm font-bold text-muted-foreground">L?i nh?n</span>
              <Textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={7}
                placeholder="Vi?t di?u b?n mu?n nh?n v?i chính mình trong tuong lai..."
                className="mt-2 min-h-48 resize-none rounded-3xl border-border bg-primary-soft/35 leading-7 focus-visible:bg-card"
              />
              <span
                aria-live="polite"
                className={`mt-2 block text-caption font-semibold ${remainingCharacters < 0 ? "text-destructive" : "text-muted-foreground/70"}`}
              >
                Còn {remainingCharacters} ký t?
              </span>
            </label>

            <Button
              type="button"
              disabled={!canSubmit || createMutation.isPending}
              onClick={() => void handleSubmit()}
              className="h-12 w-full rounded-2xl px-6 font-bold shadow-card sm:w-auto"
            >
              {createMutation.isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="mr-2 h-4 w-4" aria-hidden="true" />}
              Lên l?ch g?i
            </Button>
          </div>
        </m.div>

        <m.aside
          {...reveal}
          transition={shouldReduceMotion ? undefined : withMotionDelay(slidePreset, 0.1).transition}
          className="space-y-4"
        >
          <div className="rounded-3xl border border-border bg-surface-gradient p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">H?p ký ?c</p>
                <h2 className="text-body-lg font-bold text-foreground">Nh?ng l?i nh?n dã h?n</h2>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-primary-soft/45 p-3">
                <p className="text-h3 font-bold tracking-title text-foreground">{sortedCapsules.length}</p>
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Buu thi?p</p>
              </div>
              <div className="rounded-2xl bg-info-soft/45 p-3">
                <p className="text-h3 font-bold tracking-title text-foreground">
                  {sortedCapsules.filter((item) => item.status === "SCHEDULED").length}
                </p>
                <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Ðang h?n</p>
              </div>
            </div>
          </div>

          {capsulesQuery.isLoading && (
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="rounded-3xl border border-border bg-card p-5">
                  <div className="h-5 w-24 animate-pulse rounded-full bg-primary-soft" />
                  <div className="mt-4 h-4 w-3/4 animate-pulse rounded-full bg-primary-soft" />
                  <div className="mt-3 h-16 animate-pulse rounded-2xl bg-muted" />
                </div>
              ))}
            </div>
          )}

          {capsulesQuery.error && (
            <div className="rounded-3xl border border-destructive/20 bg-destructive/10 p-5 text-body-sm font-semibold text-destructive">
              {capsulesQuery.error instanceof Error ? capsulesQuery.error.message : "Không th? t?i Time Capsule."}
            </div>
          )}

          {!capsulesQuery.isLoading && sortedCapsules.length === 0 && (
            <div className="rounded-3xl border border-dashed border-border bg-card p-6 text-center text-body-sm text-muted-foreground shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-primary-soft text-primary">
                <CalendarDays className="h-8 w-8" aria-hidden="true" />
              </div>
              <p className="mt-4 font-bold text-foreground">B?n chua có Time Capsule nào.</p>
              <p className="mt-2">Hãy t?o buu thi?p d?u tiên cho tuong lai, nh? thôi nhung r?t dáng nh?.</p>
            </div>
          )}

          {sortedCapsules.map((capsule, index) => (
            <m.article
              key={capsule.id}
              {...(shouldReduceMotion ? {} : withMotionDelay(slidePreset, Math.min(index * 0.025, 0.14)))}
              className="rounded-3xl border border-border bg-card p-5 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className={`inline-flex rounded-full border px-3 py-1 text-caption font-bold uppercase tracking-eyebrow ${getStatusStyle(capsule.status)}`}>
                    {STATUS_LABEL[capsule.status]}
                  </p>
                  <h3 className="mt-3 text-body-lg font-bold text-foreground">{capsule.islandName}</h3>
                  <p className="mt-1 text-body-sm text-muted-foreground">
                    {capsule.provinceName} · g?i ngày {new Date(capsule.deliverOn).toLocaleDateString("vi-VN")}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                  <Clock3 className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-4 rounded-3xl border border-border bg-primary-soft/35 p-4 text-body-sm leading-relaxed text-muted-foreground">
                {capsule.message}
              </p>
              {capsule.status === "SCHEDULED" && (
                <button
                  type="button"
                  onClick={() => void handleCancel(capsule.id)}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-2xl px-2 text-caption font-bold uppercase tracking-eyebrow text-destructive transition hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-destructive/20"
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  H?y l?ch g?i
                </button>
              )}
            </m.article>
          ))}
        </m.aside>
      </section>
      </div>
    </main>
  );
}
