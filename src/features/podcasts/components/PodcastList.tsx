"use client";

import Link from "next/link";
import { Clock, Headphones, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AppImage } from "@/shared/components/AppImage";
import type { YouRadioEpisode } from "@/types/youRadio";

interface PodcastListProps {
  episodes: YouRadioEpisode[];
  loading?: boolean;
}

function formatDuration(seconds: number) {
  if (!seconds) return "Đang cập nhật";
  const minutes = Math.floor(seconds / 60);
  return `${minutes} phút`;
}

export function PodcastList({ episodes, loading }: PodcastListProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-[28px] bg-emerald-50" />
        ))}
      </div>
    );
  }

  if (episodes.length === 0) {
    return (
      <Card className="rounded-[28px] border-dashed border-emerald-200 bg-emerald-50/60">
        <CardContent className="flex min-h-56 flex-col items-center justify-center p-8 text-center">
          <Headphones className="h-10 w-10 text-emerald-700" />
          <h3 className="mt-4 text-xl font-bold text-slate-950">Chưa có tập YOU RADIO phù hợp</h3>
          <p className="mt-2 max-w-md text-sm text-slate-600">Hãy thử đổi từ khóa tìm kiếm hoặc chọn một chủ đề khác.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {episodes.map((episode) => (
        <Card key={episode.id} className="group overflow-hidden rounded-[28px] border-emerald-100 bg-white/95 transition hover:-translate-y-1 hover:shadow-xl">
          <div className="relative aspect-video overflow-hidden bg-emerald-950">
            {episode.thumbnailUrl ? (
              <AppImage src={episode.thumbnailUrl} alt={episode.title} fill className="object-cover transition duration-500 group-hover:scale-105" />
            ) : (
              <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#fbbf24,transparent_26%),linear-gradient(135deg,#014D2D,#0f766e)]">
                <Headphones className="h-14 w-14 text-white" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/70 to-transparent" />
            <Badge className="absolute left-4 top-4 bg-white text-emerald-900 shadow-sm">{episode.category.name}</Badge>
            <div className="absolute bottom-4 left-4 flex items-center gap-2 text-xs font-semibold text-white">
              <Clock className="h-4 w-4" />
              {formatDuration(episode.durationSeconds)}
            </div>
          </div>
          <CardContent className="p-5">
            <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-950">{episode.title}</h3>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{episode.description}</p>
            <Button asChild className="mt-5 w-full rounded-2xl bg-[#014D2D] hover:bg-[#013b23]">
              <Link href={`/podcasts/${episode.slug}`}>
                <Play className="mr-2 h-4 w-4" />
                Nghe tập này
              </Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
