"use client";

import Link from "next/link";
import { useState } from "react";
import { m } from "motion/react";
import { Headphones, Mic2, Play, Search, Sparkles, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PodcastList } from "@/features/podcasts/components/PodcastList";
import {
  useFeaturedYouRadioEpisodes,
  useYouRadioCategories,
  useYouRadioEpisodes,
} from "@/features/podcasts/hooks/useYouRadioQueries";
import { AppImage } from "@/shared/components/AppImage";
import { panelPreset, slidePreset, withMotionDelay } from "@/lib/motion";

function formatDuration(seconds: number) {
  if (!seconds) return "Ðang c?p nh?t";
  const minutes = Math.max(1, Math.floor(seconds / 60));
  return `${minutes} phút`;
}

export function PodcastsPage() {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("ALL");
  const categoriesQuery = useYouRadioCategories();
  const featuredQuery = useFeaturedYouRadioEpisodes(3);
  const episodesQuery = useYouRadioEpisodes({
    keyword,
    category: category === "ALL" ? undefined : category,
    size: 12,
  });

  const categories = categoriesQuery.data ?? [];
  const episodes = episodesQuery.data?.content ?? [];
  const featured = featuredQuery.data ?? [];
  const heroEpisode = featured[0] ?? episodes[0];
  const error = categoriesQuery.error || featuredQuery.error || episodesQuery.error;

  return (
    <main className="relative overflow-hidden bg-background" id="you_radio_section">
      <div className="pointer-events-none absolute left-[-12rem] top-10 h-80 w-80 rounded-full bg-primary-soft/70 blur-3xl" />
      <div className="pointer-events-none absolute right-[-10rem] top-64 h-96 w-96 rounded-full bg-info-soft/70 blur-3xl" />

      <div className="relative mx-auto max-w-[1480px] space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section className="overflow-hidden rounded-hero border border-border bg-card p-5 shadow-card md:p-6 lg:p-6">
          <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
            <m.div
              {...slidePreset}
              className="space-y-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-4 py-2 text-caption font-bold uppercase tracking-eyebrow text-primary">
                <Headphones className="h-4 w-4" aria-hidden="true" />
                Podcast c?ng d?ng
              </span>
              <div className="space-y-4">
                <h1 className="max-w-3xl text-h1 font-bold tracking-title text-foreground sm:text-display lg:text-display">
                  YOU RADIO cho nh?ng câu chuy?n dáng nghe.
                </h1>
                <p className="max-w-2xl text-body leading-8 text-muted-foreground sm:text-body-lg">
                  L?ng nghe hành trình h?c b?ng, ký ?c s? ki?n và nh?ng chia s? g?n gui t? c?ng d?ng YOU BELONG.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  className="h-11 rounded-xl bg-primary px-5 font-semibold text-primary-foreground shadow-card hover:bg-primary-hover active:bg-primary-active"
                >
                  <Link href={heroEpisode ? `/podcasts/${heroEpisode.slug}` : "#podcast_list"}>
                    <Play className="mr-2 h-4 w-4 fill-current" aria-hidden="true" />
                    Nghe t?p n?i b?t
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-xl border-border bg-card px-5 font-semibold text-primary hover:bg-primary-soft"
                >
                  <a href="#podcast_list">Khám phá t?t c?</a>
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: "T?p n?i b?t", value: featured.length || "M?i" },
                  { label: "Ch? d?", value: categories.length || "Ðang m?" },
                  { label: "Danh sách", value: episodes.length || "S?n sàng" },
                ].map((item) => (
                  <div key={item.label} className="rounded-3xl border border-border bg-primary-soft/35 p-4">
                    <p className="text-h3 font-bold tracking-title text-foreground">{item.value}</p>
                    <p className="mt-1 text-caption font-bold tracking-eyebrow text-muted-foreground">{item.label}</p>
                  </div>
                ))}
              </div>
            </m.div>

            <m.div
              {...withMotionDelay(panelPreset, 0.08)}
              className="relative"
            >
              <div className="absolute -left-5 -top-5 h-24 w-24 rounded-full bg-primary-soft blur-2xl" />
              <div className="absolute -bottom-8 -right-5 h-32 w-32 rounded-full bg-info-soft blur-2xl" />
              <div className="relative overflow-hidden rounded-hero border border-border bg-card shadow-card">
                <div className="relative aspect-[4/3] min-h-[340px]">
                  {heroEpisode?.thumbnailUrl ? (
                    <AppImage
                      src={heroEpisode.thumbnailUrl}
                      alt={heroEpisode.title}
                      fill
                      priority
                      fetchPriority="high"
                      sizes="(min-width: 1024px) 48vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-media-gradient">
                      <div className="flex h-28 w-28 items-center justify-center rounded-4xl bg-card text-primary shadow-card">
                        <Headphones className="h-14 w-14" aria-hidden="true" />
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/18 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 space-y-4 p-5 text-primary-foreground sm:p-7">
                    <span className="inline-flex items-center gap-2 rounded-full border border-card/35 bg-card/18 px-3 py-1.5 text-caption font-bold backdrop-blur">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      T?p n?i b?t
                    </span>
                    <div>
                      <h2 className="line-clamp-2 text-h3 font-bold leading-tight tracking-title sm:text-h2">
                        {heroEpisode?.title ?? "YOU RADIO dang du?c c?p nh?t"}
                      </h2>
                      <p className="mt-2 line-clamp-2 text-body-sm leading-6 text-primary-foreground/78">
                        {heroEpisode?.description ?? "Các t?p podcast m?i s? s?m xu?t hi?n t?i dây."}
                      </p>
                    </div>
                    {heroEpisode && (
                      <div className="flex flex-wrap gap-2 text-caption font-bold text-primary-foreground/90">
                        <span className="rounded-full bg-card/15 px-3 py-1.5 backdrop-blur">{heroEpisode.category.name}</span>
                        <span className="rounded-full bg-card/15 px-3 py-1.5 backdrop-blur">
                          {formatDuration(heroEpisode.durationSeconds)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="grid gap-3 border-t border-border bg-card p-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-3xl bg-primary-soft/45 p-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card text-primary shadow-sm">
                      <Mic2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-body-sm font-bold text-foreground">Gi?ng nói th?t</p>
                      <p className="text-caption text-muted-foreground">Câu chuy?n t? h?c gi?</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-3xl bg-info-soft/45 p-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card text-primary shadow-sm">
                      <Waves className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-body-sm font-bold text-foreground">Nghe m?i lúc</p>
                      <p className="text-caption text-muted-foreground">Podcast nh?, d? theo dõi</p>
                    </div>
                  </div>
                </div>
              </div>
            </m.div>
          </div>
        </section>

        <section className="rounded-4xl border border-border bg-card p-4 shadow-card md:p-5">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Tìm t?p YOU RADIO..."
                className="h-12 rounded-2xl border-border bg-primary-soft/40 pl-11 text-foreground placeholder:text-muted-foreground focus-visible:ring-ring/35"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
              <Button
                type="button"
                variant={category === "ALL" ? "default" : "outline"}
                onClick={() => setCategory("ALL")}
                className="shrink-0 rounded-2xl border-border data-[variant=outline]:bg-card"
              >
                T?t c?
              </Button>
              {categories.map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  variant={category === item.slug ? "default" : "outline"}
                  onClick={() => setCategory(item.slug)}
                  className="shrink-0 rounded-2xl border-border"
                >
                  {item.name}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {error ? (
          <div className="rounded-3xl border border-destructive/20 bg-destructive/10 p-5 text-body-sm font-semibold text-destructive">
            {error instanceof Error ? error.message : "Không th? t?i YOU RADIO."}
          </div>
        ) : (
          <section id="podcast_list">
            <PodcastList episodes={episodes} loading={episodesQuery.isLoading} />
          </section>
        )}
      </div>
    </main>
  );
}
