"use client";

import { useState } from "react";
import { Headphones, Search, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PodcastList } from "@/features/podcasts/components/PodcastList";
import { useFeaturedYouRadioEpisodes, useYouRadioCategories, useYouRadioEpisodes } from "@/features/podcasts/hooks/useYouRadioQueries";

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
  const error = categoriesQuery.error || featuredQuery.error || episodesQuery.error;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8" id="you_radio_section">
      <section className="overflow-hidden rounded-[36px] border border-emerald-100 bg-[linear-gradient(135deg,#f7f4ec,#eefcf4)] p-6 shadow-sm md:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <Badge className="bg-[#014D2D] text-white">
              <Headphones className="mr-2 h-3.5 w-3.5" />
              YOU RADIO
            </Badge>
            <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight text-slate-950 md:text-6xl">Cổng truyền cảm hứng của cộng đồng YOU BELONG</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
              Chuỗi nội dung âm thanh chính thức lan tỏa câu chuyện, góc nhìn và hành trình phát triển từ học sinh, sinh viên, phụ huynh, giảng viên và khách mời truyền cảm hứng.
            </p>
          </div>
          <Card className="rounded-[28px] border-emerald-100 bg-white/80 backdrop-blur">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-amber-100 p-3 text-amber-700"><Sparkles className="h-5 w-5" /></div>
                <div>
                  <p className="text-sm font-bold text-slate-950">Tập nổi bật</p>
                  <p className="text-sm text-slate-500">Nội dung mới hoặc được đề xuất</p>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {featuredQuery.isLoading
                  ? Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="rounded-2xl border border-emerald-50 bg-white p-3">
                        <div className="h-9 animate-pulse rounded-xl bg-emerald-50" />
                      </div>
                    ))
                  : featured.map((item) => (
                      <div key={item.id} className="rounded-2xl border border-emerald-50 bg-white p-3">
                        <p className="line-clamp-1 text-sm font-bold text-slate-950">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{item.category.name}</p>
                      </div>
                    ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mt-8 rounded-[32px] border border-slate-100 bg-white p-4 shadow-sm md:p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Tìm tập YOU RADIO..." className="h-12 rounded-2xl pl-11" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant={category === "ALL" ? "default" : "outline"} onClick={() => setCategory("ALL")} className="rounded-2xl">
              Tất cả
            </Button>
            {categories.map((item) => (
              <Button key={item.id} type="button" variant={category === item.slug ? "default" : "outline"} onClick={() => setCategory(item.slug)} className="rounded-2xl">
                {item.name}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {error ? (
        <div className="mt-8 rounded-[28px] border border-rose-100 bg-rose-50 p-5 text-sm font-semibold text-rose-700">
          {error instanceof Error ? error.message : "Không thể tải YOU RADIO."}
        </div>
      ) : (
        <section className="mt-8">
          <PodcastList episodes={episodes} loading={episodesQuery.isLoading} />
        </section>
      )}
    </main>
  );
}

