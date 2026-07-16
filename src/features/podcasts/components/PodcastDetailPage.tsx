"use client";

import Link from "next/link";
import { m } from "motion/react";
import { ArrowLeft, CalendarDays, Clock, Headphones, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AudioPlayer } from "@/features/podcasts/components/AudioPlayer";
import { useSaveYouRadioWatchProgress, useYouRadioEpisode } from "@/features/podcasts/hooks/useYouRadioQueries";
import { panelPreset, slidePreset, withMotionDelay } from "@/lib/motion";
import { AppImage } from "@/shared/components/AppImage";

interface PodcastDetailPageProps {
  slug: string;
}

function formatDate(value: string | null) {
  if (!value) return "Chua xu?t b?n";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(new Date(value));
}

function formatDuration(seconds: number) {
  if (!seconds) return "Ðang c?p nh?t";
  const minutes = Math.max(1, Math.floor(seconds / 60));
  return `${minutes} phút`;
}

export function PodcastDetailPage({ slug }: PodcastDetailPageProps) {
  const episodeQuery = useYouRadioEpisode(slug);
  const saveProgressMutation = useSaveYouRadioWatchProgress();
  const episode = episodeQuery.data;

  const handleSaveProgress = async (progressSeconds: number, completed: boolean) => {
    if (!episode) return;
    try {
      await saveProgressMutation.mutateAsync({ episodeId: episode.id, payload: { progressSeconds, completed } });
      toast.success(completed ? "Ðã hoàn thành t?p YOU RADIO." : "Ðã luu ti?n d? nghe.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không th? luu ti?n d? nghe.");
    }
  };

  if (episodeQuery.isLoading) {
    return (
      <main className="bg-background px-4 py-10 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="h-[620px] animate-pulse rounded-hero border border-border bg-gradient-to-br from-primary-soft via-info-soft to-card" />
        </div>
      </main>
    );
  }

  if (episodeQuery.error || !episode) {
    return (
      <main className="bg-background px-4 py-16 text-center lg:px-8">
        <Card className="mx-auto max-w-3xl rounded-4xl border-destructive/20 bg-destructive/10">
          <CardContent className="p-6">
            <Headphones className="mx-auto h-10 w-10 text-destructive" aria-hidden="true" />
            <h1 className="mt-4 text-h3 font-bold text-foreground">Không th? t?i t?p YOU RADIO</h1>
            <p className="mt-2 text-body-sm text-destructive">
              {episodeQuery.error instanceof Error ? episodeQuery.error.message : "T?p này không t?n t?i ho?c chua du?c xu?t b?n."}
            </p>
            <Button asChild className="mt-6 rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active">
              <Link href="/podcasts">Quay l?i YOU RADIO</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute left-[-12rem] top-20 h-80 w-80 rounded-full bg-primary-soft/70 blur-3xl" />
      <div className="pointer-events-none absolute right-[-12rem] top-72 h-96 w-96 rounded-full bg-info-soft/70 blur-3xl" />

      <div className="relative mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Button asChild variant="ghost" className="mb-6 rounded-xl text-primary hover:bg-primary-soft hover:text-primary">
          <Link href="/podcasts">
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Quay l?i danh sách
          </Link>
        </Button>

        <section className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <m.div
            {...panelPreset}
            className="relative"
          >
            <div className="absolute -left-5 -top-5 h-28 w-28 rounded-full bg-primary-soft blur-2xl" />
            <div className="absolute -bottom-6 -right-4 h-36 w-36 rounded-full bg-info-soft blur-2xl" />
            <div className="relative overflow-hidden rounded-hero border border-border bg-card shadow-card">
              <div className="relative aspect-square">
                {episode.thumbnailUrl ? (
                  <AppImage
                    src={episode.thumbnailUrl}
                    alt={episode.title}
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-media-gradient">
                    <div className="flex h-28 w-28 items-center justify-center rounded-4xl bg-card text-primary shadow-card">
                      <Headphones className="h-14 w-14" aria-hidden="true" />
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/68 via-foreground/12 to-transparent" />
                <div className="absolute left-5 top-5 rounded-full border border-card/35 bg-card/88 px-4 py-2 text-caption font-bold text-primary shadow-sm backdrop-blur">
                  {episode.category.name}
                </div>
                {episode.featured && (
                  <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-card/30 bg-card/15 px-4 py-2 text-caption font-bold text-primary-foreground backdrop-blur">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    T?p n?i b?t
                  </div>
                )}
              </div>
              <div className="grid gap-3 border-t border-border p-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-primary-soft/45 p-4">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Th?i lu?ng</p>
                  <p className="mt-1 text-body-lg font-bold text-foreground">{formatDuration(episode.durationSeconds)}</p>
                </div>
                <div className="rounded-3xl bg-info-soft/45 p-4">
                  <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Ch? d?</p>
                  <p className="mt-1 line-clamp-1 text-body-lg font-bold text-foreground">{episode.category.name}</p>
                </div>
              </div>
            </div>
          </m.div>

          <m.div
            {...withMotionDelay(slidePreset, 0.08)}
            className="space-y-6"
          >
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-4 py-2 text-caption font-bold uppercase tracking-eyebrow text-primary">
                <Headphones className="h-4 w-4" aria-hidden="true" />
                YOU RADIO
              </span>
              <h1 className="text-h1 font-bold tracking-title text-foreground md:text-display">
                {episode.title}
              </h1>
              <div className="flex flex-wrap gap-3 text-body-sm font-semibold text-muted-foreground">
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2">
                  <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
                  {formatDate(episode.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2">
                  <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                  {formatDuration(episode.durationSeconds)}
                </span>
              </div>
            </div>

            <p className="max-w-3xl text-body leading-8 text-muted-foreground sm:text-body-lg">{episode.description}</p>

            <AudioPlayer
              episodeId={episode.id}
              title={episode.title}
              src={episode.videoUrl}
              durationSeconds={episode.durationSeconds}
              saving={saveProgressMutation.isPending}
              onSaveProgress={handleSaveProgress}
            />
          </m.div>
        </section>
      </div>
    </main>
  );
}
