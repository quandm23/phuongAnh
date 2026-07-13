"use client";

import Link from "next/link";
import { ArrowLeft, CalendarDays, Headphones } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AudioPlayer } from "@/features/podcasts/components/AudioPlayer";
import { useSaveYouRadioWatchProgress, useYouRadioEpisode } from "@/features/podcasts/hooks/useYouRadioQueries";
import { AppImage } from "@/shared/components/AppImage";

interface PodcastDetailPageProps {
  slug: string;
}

function formatDate(value: string | null) {
  if (!value) return "Chưa xuất bản";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(new Date(value));
}

export function PodcastDetailPage({ slug }: PodcastDetailPageProps) {
  const episodeQuery = useYouRadioEpisode(slug);
  const saveProgressMutation = useSaveYouRadioWatchProgress();
  const episode = episodeQuery.data;

  const handleSaveProgress = async (progressSeconds: number, completed: boolean) => {
    if (!episode) return;
    try {
      await saveProgressMutation.mutateAsync({ episodeId: episode.id, payload: { progressSeconds, completed } });
      toast.success(completed ? "Đã hoàn thành tập YOU RADIO." : "Đã lưu tiến độ nghe.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu tiến độ nghe.");
    }
  };

  if (episodeQuery.isLoading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10 lg:px-8">
        <div className="h-[520px] animate-pulse rounded-[36px] bg-emerald-50" />
      </main>
    );
  }

  if (episodeQuery.error || !episode) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center lg:px-8">
        <Card className="rounded-[32px] border-rose-100 bg-rose-50">
          <CardContent className="p-8">
            <Headphones className="mx-auto h-10 w-10 text-rose-700" />
            <h1 className="mt-4 text-2xl font-black text-slate-950">Không thể tải tập YOU RADIO</h1>
            <p className="mt-2 text-sm text-rose-700">{episodeQuery.error instanceof Error ? episodeQuery.error.message : "Tập này không tồn tại hoặc chưa được xuất bản."}</p>
            <Button asChild className="mt-6 rounded-2xl bg-[#014D2D]">
              <Link href="/podcasts">Quay lại YOU RADIO</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
      <Button asChild variant="ghost" className="mb-6 rounded-2xl">
        <Link href="/podcasts"><ArrowLeft className="mr-2 h-4 w-4" /> Quay lại danh sách</Link>
      </Button>

      <section className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div className="overflow-hidden rounded-[36px] border border-emerald-100 bg-emerald-950 shadow-sm">
          <div className="relative aspect-square bg-emerald-900">
            {episode.thumbnailUrl ? (
              <AppImage src={episode.thumbnailUrl} alt={episode.title} fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_35%_25%,#fbbf24,transparent_28%),linear-gradient(135deg,#014D2D,#0f766e)]">
                <Headphones className="h-20 w-20 text-white" />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <Badge className="bg-[#014D2D] text-white">{episode.category.name}</Badge>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 md:text-5xl">{episode.title}</h1>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" /> {formatDate(episode.publishedAt)}</span>
              {episode.featured && <span className="font-semibold text-amber-700">Tập nổi bật</span>}
            </div>
          </div>

          <p className="text-base leading-8 text-slate-650">{episode.description}</p>

          <AudioPlayer
            episodeId={episode.id}
            title={episode.title}
            src={episode.videoUrl}
            durationSeconds={episode.durationSeconds}
            saving={saveProgressMutation.isPending}
            onSaveProgress={handleSaveProgress}
          />
        </div>
      </section>
    </main>
  );
}
