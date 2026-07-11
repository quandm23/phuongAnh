"use client";

import { useMemo, useState } from "react";
import { Clock3, LoaderCircle, Mail, Send, Sparkles, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  useCancelTimeCapsule,
  useCreateTimeCapsule,
  useMyTimeCapsules,
} from "@/features/time-capsule/hooks/useTimeCapsuleQueries";
import type { TimeCapsuleStatus } from "@/services/time-capsule/timeCapsuleService";

function defaultDeliverDate() {
  const now = new Date();
  const septemberFifth = new Date(now.getFullYear(), 8, 5);
  const target = septemberFifth >= now ? septemberFifth : new Date(now.getFullYear() + 1, 8, 5);
  return target.toISOString().slice(0, 10);
}

const STATUS_LABEL: Record<TimeCapsuleStatus, string> = {
  SCHEDULED: "Đang chờ gửi",
  SENT: "Đã gửi",
  CANCELLED: "Đã hủy",
  FAILED: "Gửi thất bại",
};

export function TimeCapsulePage() {
  const capsulesQuery = useMyTimeCapsules();
  const createMutation = useCreateTimeCapsule();
  const cancelMutation = useCancelTimeCapsule();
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
      toast.success("Time Capsule đã được lên lịch gửi.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tạo Time Capsule.");
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      toast.success("Đã hủy Time Capsule.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể hủy Time Capsule.");
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-[36px] border border-emerald-100 bg-[radial-gradient(circle_at_top_left,#ecfdf5_0%,#fff8e8_44%,#ffffff_100%)] p-6 shadow-sm md:p-10">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black uppercase tracking-[0.22em] text-emerald-800 ring-1 ring-emerald-100">
            <Sparkles className="h-3.5 w-3.5" />
            Time Capsule
          </span>
          <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-5xl">
            Bưu thiếp gửi chính mình ở giảng đường Đại học
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 md:text-base">
            Lưu lại chiếc ghim hôm nay cùng lời nhắn cho tương lai. Đến ngày bạn chọn, YOU BELONG sẽ gửi email nhắc bạn rằng dù ở đâu, bạn vẫn thuộc về gia đình Tinh Hoa.
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="rounded-[30px] border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Tạo bưu thiếp</p>
              <h2 className="text-xl font-black text-slate-950">Gửi lời nhắn đến tương lai</h2>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Email nhận</span>
              <input
                value={recipientEmail}
                onChange={(event) => setRecipientEmail(event.target.value)}
                placeholder="Để trống để gửi tới email tài khoản"
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
              />
            </label>

            <label className="block">
              <span className="text-sm font-bold text-slate-700">Ngày gửi</span>
              <input
                type="date"
                value={deliverOn}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(event) => setDeliverOn(event.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
              />
            </label>

            <label className="block">
              <span className="text-sm font-bold text-slate-700">Lời nhắn</span>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={7}
                placeholder="Viết điều bạn muốn nhắn với chính mình trong tương lai..."
                className="mt-2 w-full resize-none rounded-2xl border border-slate-200 px-4 py-3 text-sm leading-relaxed outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
              />
              <span className={`mt-2 block text-xs font-semibold ${remainingCharacters < 0 ? "text-rose-600" : "text-slate-400"}`}>
                Còn {remainingCharacters} ký tự
              </span>
            </label>

            <Button
              type="button"
              disabled={!canSubmit || createMutation.isPending}
              onClick={handleSubmit}
              className="h-12 rounded-2xl bg-[#014D2D] px-6 font-bold"
            >
              {createMutation.isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Lên lịch gửi
            </Button>
          </div>
        </div>

        <aside className="space-y-4">
          {capsulesQuery.isLoading && (
            <div className="h-40 animate-pulse rounded-[28px] bg-emerald-50" />
          )}

          {capsulesQuery.error && (
            <div className="rounded-[28px] border border-rose-100 bg-rose-50 p-5 text-sm font-semibold text-rose-700">
              {capsulesQuery.error instanceof Error ? capsulesQuery.error.message : "Không thể tải Time Capsule."}
            </div>
          )}

          {!capsulesQuery.isLoading && sortedCapsules.length === 0 && (
            <div className="rounded-[28px] border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Bạn chưa có Time Capsule nào. Hãy tạo bưu thiếp đầu tiên cho tương lai.
            </div>
          )}

          {sortedCapsules.map((capsule) => (
            <article key={capsule.id} className="rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">
                    {STATUS_LABEL[capsule.status]}
                  </p>
                  <h3 className="mt-2 text-lg font-black text-slate-950">{capsule.islandName}</h3>
                  <p className="mt-1 text-sm text-slate-500">{capsule.provinceName} · gửi ngày {new Date(capsule.deliverOn).toLocaleDateString("vi-VN")}</p>
                </div>
                <Clock3 className="h-5 w-5 text-emerald-700" />
              </div>
              <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
                {capsule.message}
              </p>
              {capsule.status === "SCHEDULED" && (
                <button
                  type="button"
                  onClick={() => handleCancel(capsule.id)}
                  className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-rose-600 transition hover:text-rose-700"
                >
                  <XCircle className="h-4 w-4" />
                  Hủy lịch gửi
                </button>
              )}
            </article>
          ))}
        </aside>
      </section>
    </main>
  );
}
