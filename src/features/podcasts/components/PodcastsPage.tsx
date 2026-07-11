"use client";

import { useState } from "react";
import { Play, Eye, Clock, Search, Headphones } from "lucide-react";
import type { Podcast } from "@/types/app";

interface PodcastsPageProps {
  podcasts: Podcast[];
}

export function PodcastsPage({ podcasts }: PodcastsPageProps) {
  const [activePodcast, setActivePodcast] = useState<Podcast | null>(
    podcasts[0] || null
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = [
    "All",
    ...Array.from(new Set(podcasts.map((p) => p.category))),
  ];

  const filteredPodcasts = podcasts.filter((p) => {
    const matchesCategory =
      selectedCategory === "All" || p.category === selectedCategory;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div
      className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
      id="you_radio_section"
    >
      {/* Main Video Player Area */}
      <div className="lg:col-span-8 space-y-6">
        <div className="text-left space-y-2 mb-6">
          <span className="bg-[#014D2D]/10 text-[#014D2D] font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider inline-flex items-center gap-1">
            <Headphones className="h-3 w-3" />
            YOU RADIO PODCAST SERIES
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Cổng Truyền Cảm Hứng & Định Hướng
          </h1>
          <p className="text-gray-500 text-sm">
            Nơi lan tỏa những câu chuyện, góc nhìn và hành trình phát triển
            thực tế từ các sinh viên, học sinh đạt học bổng, phụ huynh, giảng
            viên và khách mời truyền cảm hứng.
          </p>
        </div>

        {activePodcast ? (
          <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 p-4 space-y-4">
            <div className="aspect-video w-full bg-slate-950 rounded-2xl overflow-hidden relative">
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10 bg-slate-900/80 p-8 text-center">
                <Play className="h-16 w-16 text-[#014D2D] fill-[#014D2D] bg-white rounded-full p-4 mb-4 hover:scale-110 transition-transform cursor-pointer" />
                <h3 className="font-extrabold text-lg md:text-xl max-w-xl">
                  {activePodcast.title}
                </h3>
                <p className="text-xs text-gray-400 mt-2">
                  Nhấn để phát video podcast
                </p>
              </div>
            </div>

            <div className="space-y-4 px-2 py-2">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="bg-emerald-50 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                  {activePodcast.category}
                </span>
                <div className="flex gap-4 text-xs font-mono text-gray-400">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" /> {activePodcast.views} lượt
                    xem
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {activePodcast.duration}{" "}
                    phút
                  </span>
                </div>
              </div>

              <h2 className="text-xl font-bold text-gray-900 tracking-tight leading-snug">
                {activePodcast.title}
              </h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                {activePodcast.desc}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 rounded-3xl p-12 text-center text-gray-400 border border-dashed">
            Không có podcast hoạt động
          </div>
        )}
      </div>

      {/* Playlist & Search - Column Right */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h3 className="text-lg font-bold text-gray-900 tracking-tight">
            Danh sách phát
          </h3>

          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm tập podcast..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#014D2D]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-1.5 pb-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all border cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#014D2D] text-white border-[#014D2D]"
                    : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                }`}
              >
                {cat === "All" ? "Tất cả" : cat}
              </button>
            ))}
          </div>

          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {filteredPodcasts.map((pod) => (
              <div
                key={pod.id}
                onClick={() => setActivePodcast(pod)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex gap-3 items-start hover:bg-slate-50 ${
                  activePodcast?.id === pod.id
                    ? "border-[#014D2D]/30 bg-[#014D2D]/5 shadow-sm"
                    : "border-gray-100 bg-white"
                }`}
              >
                <div className="w-16 h-16 rounded-xl bg-slate-900 flex-shrink-0 flex items-center justify-center relative">
                  <Play className="h-5 w-5 text-emerald-400" />
                  <span className="absolute bottom-1 right-1 text-[8px] bg-black/80 px-1 rounded text-white font-mono">
                    {pod.duration}
                  </span>
                </div>
                <div className="space-y-1">
                  <h4
                    className={`text-xs font-bold line-clamp-2 leading-snug ${
                      activePodcast?.id === pod.id
                        ? "text-[#014D2D]"
                        : "text-gray-900"
                    }`}
                  >
                    {pod.title}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-mono">
                    {pod.category}
                  </p>
                </div>
              </div>
            ))}

            {filteredPodcasts.length === 0 && (
              <p className="text-center text-xs text-gray-400 py-6">
                Không tìm thấy tập podcast nào khớp.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
