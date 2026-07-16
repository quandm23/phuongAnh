"use client";

import Link from "next/link";
import { m, useReducedMotion } from "motion/react";
import { Clock, Headphones, Play, Radio } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AppImage } from "@/shared/components/AppImage";
import { slidePreset, withMotionDelay } from "@/lib/motion";
import type { YouRadioEpisode } from "@/types/youRadio";

interface PodcastListProps {
  episodes: YouRadioEpisode[];
  loading?: boolean;
}

function formatDuration(seconds: number) {
  if (!seconds) return "Đang cập nhật";
  const minutes = Math.max(1, Math.floor(seconds / 60));
  return `${minutes} phút`;
}

export function PodcastList({ episodes, loading }: PodcastListProps) {
  const shouldReduceMotion = useReducedMotion();
  if (loading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-4xl border border-border bg-card p-3 shadow-card"
          >
            <div className="h-64 animate-pulse rounded-3xl bg-gradient-to-br from-primary-soft via-info-soft to-card" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-24 animate-pulse rounded-full bg-primary-soft" />
              <div className="h-5 w-4/5 animate-pulse rounded-full bg-primary-soft" />
              <div className="h-4 w-full animate-pulse rounded-full bg-primary-soft" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (episodes.length === 0) {
    return (
      <Card className="rounded-4xl border-dashed border-border bg-primary-soft/60 shadow-none">
        <CardContent className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-card text-primary shadow-sm">
            <Headphones className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="mt-5 text-h4 font-bold text-foreground">Chưa có tập YOU RADIO phù hợp</h3>
          <p className="mt-2 max-w-md text-body-sm leading-6 text-muted-foreground">
            Hãy thử đổi từ khóa tìm kiếm hoặc chọn một chủ đề khác.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {episodes.map((episode, index) => (
        <m.article
          key={episode.id}
          {...(shouldReduceMotion ? {} : withMotionDelay(slidePreset, Math.min(index * 0.025, 0.16)))}
          whileHover={shouldReduceMotion ? undefined : { y: -2 }}
          className="group overflow-hidden rounded-4xl border border-border bg-card shadow-card transition-colors hover:border-primary/25"
        >
          <Link
            href={`/podcasts/${episode.slug}`}
            aria-label={`Nghe tập ${episode.title}`}
            className="block focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-primary">
              {episode.thumbnailUrl ? (
                <AppImage
                  src={episode.thumbnailUrl}
                  alt={episode.title}
                  fill
                  sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                  loading="lazy"
                  className="object-cover transition duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-media-gradient">
                  <div className="flex h-20 w-20 items-center justify-center rounded-4xl bg-card text-primary shadow-card">
                    <Headphones className="h-10 w-10" aria-hidden="true" />
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/65 via-foreground/12 to-transparent" />
              <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-3">
                <span className="line-clamp-1 rounded-full border border-card/40 bg-card/88 px-3 py-1.5 text-caption font-bold text-primary shadow-sm backdrop-blur">
                  {episode.category.name}
                </span>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-card text-primary shadow-card transition group-hover:scale-105">
                  <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                </span>
              </div>
              <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-card/14 px-3 py-1.5 text-caption font-bold text-primary-foreground backdrop-blur">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {formatDuration(episode.durationSeconds)}
              </div>
            </div>
            <div className="space-y-3 p-5">
              <div className="flex items-center gap-2 text-caption font-bold tracking-eyebrow text-muted-foreground">
                <Radio className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Episode
              </div>
              <h3 className="line-clamp-2 text-h4 font-bold leading-tight tracking-title text-foreground transition-colors group-hover:text-primary">
                {episode.title}
              </h3>
              <p className="line-clamp-3 text-body-sm leading-6 text-muted-foreground">{episode.description}</p>
              <span className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-primary-soft px-4 text-body-sm font-bold text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                Nghe tập này
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </m.article>
      ))}
    </div>
  );
}
