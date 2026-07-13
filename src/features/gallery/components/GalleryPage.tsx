"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Calendar, Camera, ChevronLeft, ChevronRight, Eye, X } from "lucide-react";
import { AppImage } from "@/shared/components/AppImage";

export interface AlbumItem {
  id: string;
  title: string;
  date: string;
  desc: string;
  coverImage: string;
  images: string[];
}

interface GalleryPageProps {
  albums: AlbumItem[];
  isLoading?: boolean;
  errorMessage?: string | null;
}

export function GalleryPage({ albums, isLoading = false, errorMessage }: GalleryPageProps) {
  const [activeAlbum, setActiveAlbum] = useState<AlbumItem | null>(null);
  const [viewerImage, setViewerImage] = useState<string | null>(null);

  const viewerIndex =
    activeAlbum && viewerImage ? activeAlbum.images.indexOf(viewerImage) : -1;

  const showPreviousImage = () => {
    if (!activeAlbum || viewerIndex < 0) {
      return;
    }
    setViewerImage(activeAlbum.images[(viewerIndex - 1 + activeAlbum.images.length) % activeAlbum.images.length]);
  };

  const showNextImage = () => {
    if (!activeAlbum || viewerIndex < 0) {
      return;
    }
    setViewerImage(activeAlbum.images[(viewerIndex + 1) % activeAlbum.images.length]);
  };

  useEffect(() => {
    if (!viewerImage) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [viewerImage]);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8" id="gallery_view_section">
      <AnimatePresence mode="wait">
        {!activeAlbum ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-10">
            <div className="mx-auto max-w-2xl space-y-3 text-center">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800 ring-1 ring-emerald-100">
                <Camera className="h-3.5 w-3.5" />
                Thư viện ảnh & video
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                Hành trình ghi dấu
              </h1>
              <p className="text-sm leading-6 text-slate-500">
                Album được tải trực tiếp từ thư viện sự kiện của hệ thống.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {isLoading &&
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="h-96 animate-pulse rounded-[28px] bg-emerald-50" />
                ))}

              {errorMessage && (
                <div className="rounded-[28px] border border-rose-100 bg-rose-50 p-6 text-sm font-semibold text-rose-700 md:col-span-3">
                  {errorMessage}
                </div>
              )}

              {!isLoading && !errorMessage && albums.length === 0 && (
                <div className="rounded-[28px] border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500 md:col-span-3">
                  Chưa có album từ hệ thống.
                </div>
              )}

              {albums.map((album) => (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => setActiveAlbum(album)}
                  aria-label={`Xem album ${album.title}`}
                  className="group overflow-hidden rounded-[28px] border border-slate-100 bg-white text-left shadow-sm transition-all hover:-translate-y-1 hover:border-emerald-100 hover:shadow-xl hover:shadow-emerald-950/8 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
                >
                  <div className="relative h-56 overflow-hidden">
                    <AppImage
                      src={album.coverImage}
                      alt={album.title}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35 opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-950 shadow-md">
                        <Eye className="h-4 w-4" />
                        Xem album ({album.images.length} ảnh)
                      </span>
                    </div>
                  </div>
                  <div className="space-y-3 p-6">
                    <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {album.date}
                    </div>
                    <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-slate-950 transition-colors group-hover:text-emerald-800">
                      {album.title}
                    </h3>
                    <p className="line-clamp-3 text-xs leading-relaxed text-slate-500">
                      {album.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="mx-auto max-w-5xl space-y-8">
            <button
              type="button"
              onClick={() => setActiveAlbum(null)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 transition hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại danh sách album
            </button>
            <div className="space-y-4 rounded-[32px] border border-slate-100 bg-white p-6 shadow-sm md:p-8">
              <span className="block text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-800">
                Album sự kiện
              </span>
              <h2 className="text-2xl font-bold leading-tight tracking-tight text-slate-950">
                {activeAlbum.title}
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-slate-500">{activeAlbum.desc}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {activeAlbum.images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setViewerImage(image)}
                  aria-label={`Mở ảnh ${index + 1} trong album ${activeAlbum.title}`}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 transition-all hover:border-emerald-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
                >
                  <AppImage src={image} alt={`Ảnh ${index + 1} trong album ${activeAlbum.title}`} fill sizes="(min-width: 768px) 25vw, 50vw" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewerImage && activeAlbum && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[120] flex min-h-dvh flex-col overflow-hidden bg-[#06130f]/95 text-white backdrop-blur-xl" role="dialog" aria-modal="true" aria-label={`Xem ảnh trong album ${activeAlbum.title}`}>
            <div className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-emerald-200/80">
                  Thư viện Tinh Hoa
                </p>
                <h2 className="mt-1 truncate text-sm font-semibold text-white/90 sm:text-base">
                  {activeAlbum.title}
                </h2>
              </div>
              <button
                type="button"
                  onClick={() => setViewerImage(null)}
                  aria-label="Đóng trình xem ảnh"
                  title="Đóng trình xem ảnh"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white shadow-lg shadow-black/20 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-24 pt-4 sm:px-8 lg:px-12">
              {activeAlbum.images.length > 1 && (
                <button
                  type="button"
                  onClick={showPreviousImage}
                  aria-label="Xem ảnh trước"
                  title="Xem ảnh trước"
                  className="absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white shadow-lg shadow-black/30 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20 md:flex"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
              )}
              <motion.div key={viewerImage} initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.22, ease: "easeOut" }} className="flex h-full w-full items-center justify-center">
                <AppImage src={viewerImage} alt={`Ảnh ${viewerIndex + 1} trong album ${activeAlbum.title}`} width={1180} height={780} referrerPolicy="no-referrer" className="h-auto max-h-[78dvh] w-[min(92vw,1180px)] rounded-[28px] border border-white/12 object-contain shadow-[0_34px_100px_rgba(0,0,0,0.55)]" />
              </motion.div>
              {activeAlbum.images.length > 1 && (
                <button
                  type="button"
                  onClick={showNextImage}
                  aria-label="Xem ảnh tiếp theo"
                  title="Xem ảnh tiếp theo"
                  className="absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white shadow-lg shadow-black/30 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20 md:flex"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
