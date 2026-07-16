"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageIcon,
  Sparkles,
  X,
} from "lucide-react";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import { AppDialogContent } from "@/shared/components/AppDialog";
import { AppImage } from "@/shared/components/AppImage";
import { fadePreset, panelPreset, slidePreset, withMotionDelay } from "@/lib/motion";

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

const albumHeights = ["h-[420px]", "h-[340px]", "h-[500px]", "h-[380px]", "h-[460px]"];
const imageHeights = ["h-72", "h-96", "h-80", "h-[28rem]", "h-64", "h-[24rem]"];
export function GalleryPage({ albums, isLoading = false, errorMessage }: GalleryPageProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeAlbum, setActiveAlbum] = useState<AlbumItem | null>(null);
  const [viewerImage, setViewerImage] = useState<string | null>(null);
  const totalImages = useMemo(
    () => albums.reduce((total, album) => total + album.images.length, 0),
    [albums],
  );

  const viewerIndex = useMemo(
    () => (activeAlbum && viewerImage ? activeAlbum.images.indexOf(viewerImage) : -1),
    [activeAlbum, viewerImage],
  );

  const showPreviousImage = useCallback(() => {
    if (!activeAlbum || viewerIndex < 0) {
      return;
    }
    setViewerImage(activeAlbum.images[(viewerIndex - 1 + activeAlbum.images.length) % activeAlbum.images.length]);
  }, [activeAlbum, viewerIndex]);

  const showNextImage = useCallback(() => {
    if (!activeAlbum || viewerIndex < 0) {
      return;
    }
    setViewerImage(activeAlbum.images[(viewerIndex + 1) % activeAlbum.images.length]);
  }, [activeAlbum, viewerIndex]);

  useEffect(() => {
    if (!viewerImage) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setViewerImage(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [viewerImage]);

  return (
    <div
      className="relative overflow-hidden bg-background"
      id="gallery_view_section"
    >
      <div className="pointer-events-none absolute left-[-12rem] top-10 h-80 w-80 rounded-full bg-secondary-soft/70 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute right-[-10rem] top-56 h-96 w-96 rounded-full bg-primary-soft/80 blur-3xl" aria-hidden="true" />

      <AnimatePresence mode="wait">
        {!activeAlbum ? (
          <m.div
            key="album-list"
            {...(shouldReduceMotion ? {} : slidePreset)}
            className="relative mx-auto max-w-[1480px] space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
          >
            <section className="overflow-hidden rounded-hero border border-border bg-card p-6 shadow-card md:p-6">
              <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
                <div className="max-w-3xl space-y-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-primary-soft px-4 py-2 text-caption font-bold uppercase tracking-eyebrow text-primary">
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    Thu vi?n c?ng d?ng
                  </span>
                  <div className="space-y-3">
                    <h1 className="max-w-2xl text-h1 font-bold tracking-title text-foreground sm:text-display lg:text-display">
                      Nh?ng kho?nh kh?c dáng nh?.
                    </h1>
                    <p className="max-w-2xl text-body leading-8 text-muted-foreground sm:text-body-lg">
                      Khám phá album s? ki?n c?a YOU BELONG theo phong cách nh? nhàng, tr?c quan và d? ch?m.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:max-w-md lg:justify-self-end">
                  <div className="rounded-2xl border border-border bg-primary-soft/70 p-5">
                    <p className="text-h2 font-bold text-primary">{albums.length}</p>
                    <p className="mt-1 text-body-sm font-semibold text-muted-foreground">Album</p>
                  </div>
                  <div className="rounded-2xl border border-border bg-secondary-soft p-5">
                    <p className="text-h2 font-bold text-primary">{totalImages}</p>
                    <p className="mt-1 text-body-sm font-semibold text-muted-foreground">Kho?nh kh?c</p>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-5">
                    <Sparkles className="h-7 w-7 text-primary" aria-hidden="true" />
                    <p className="mt-3 text-body-sm font-semibold leading-5 text-muted-foreground">C?p nh?t t? s? ki?n</p>
                  </div>
                </div>
              </div>
            </section>

            <div className="columns-1 gap-5 sm:columns-2 xl:columns-3 2xl:columns-4">
              {isLoading &&
                Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className={`mb-5 break-inside-avoid overflow-hidden rounded-4xl border border-border bg-card p-3 shadow-card ${albumHeights[index % albumHeights.length]}`}
                  >
                    <div className="h-full animate-pulse rounded-2xl bg-primary-soft" />
                  </div>
                ))}

              {errorMessage && (
                <div className="mb-5 break-inside-avoid rounded-3xl border border-destructive/20 bg-destructive/10 p-6 text-body-sm font-semibold text-destructive">
                  {errorMessage}
                </div>
              )}

              {!isLoading && !errorMessage && albums.length === 0 && (
                <div className="mb-5 break-inside-avoid rounded-4xl border border-dashed border-border bg-card p-6 text-center shadow-card">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-primary-soft text-primary">
                    <ImageIcon className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-body-lg font-bold text-foreground">Chua có album t? h? th?ng.</h2>
                  <p className="mt-2 text-body-sm leading-6 text-muted-foreground">
                    Khi s? ki?n có ?nh, album s? t? d?ng xu?t hi?n t?i dây.
                  </p>
                </div>
              )}

              {albums.map((album, index) => (
                <m.button
                  key={album.id}
                  type="button"
                  onClick={() => setActiveAlbum(album)}
                  aria-label={`Xem album ${album.title}`}
                  {...(shouldReduceMotion ? {} : withMotionDelay(slidePreset, Math.min(index * 0.025, 0.16)))}
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                  className="group mb-5 block w-full break-inside-avoid overflow-hidden rounded-4xl border border-border bg-card text-left shadow-card transition-colors hover:border-primary/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
                >
                  <div className={`relative overflow-hidden ${albumHeights[index % albumHeights.length]}`}>
                    <AppImage
                      src={album.coverImage}
                      alt={album.title}
                      fill
                      sizes="(min-width: 1536px) 25vw, (min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/72 via-primary/10 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
                    <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-card/40 bg-card/85 px-3 py-1.5 text-caption font-bold text-primary shadow-sm backdrop-blur">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {album.date}
                      </span>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-card/35 bg-card/85 text-primary shadow-sm backdrop-blur transition group-hover:scale-105">
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 space-y-3 p-5 text-primary-foreground">
                      <span className="inline-flex items-center rounded-full bg-card/95 px-3 py-1 text-caption font-bold text-primary shadow-sm">
                        {album.images.length} ?nh
                      </span>
                      <div className="space-y-2">
                        <h3 className="line-clamp-2 text-h4 font-bold leading-tight tracking-title">
                          {album.title}
                        </h3>
                        <p className="line-clamp-2 text-body-sm leading-6 text-primary-foreground/82">
                          {album.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                </m.button>
              ))}
            </div>
          </m.div>
        ) : (
          <m.div
            key="album-detail"
            {...(shouldReduceMotion ? {} : panelPreset)}
            className="relative mx-auto max-w-[1480px] space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
          >
            <button
              type="button"
              onClick={() => setActiveAlbum(null)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-body-sm font-bold text-primary shadow-sm transition hover:border-primary/25 hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Quay l?i danh sách album
            </button>

            <section className="overflow-hidden rounded-hero border border-border bg-card p-6 shadow-card md:p-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-caption font-bold uppercase tracking-eyebrow text-primary">
                <Camera className="h-4 w-4" aria-hidden="true" />
                Album s? ki?n
              </span>
              <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
                <div className="space-y-3">
                  <h2 className="max-w-4xl text-h2 font-bold leading-tight tracking-title text-foreground sm:text-h1">
                    {activeAlbum.title}
                  </h2>
                  <p className="max-w-3xl text-body leading-8 text-muted-foreground">{activeAlbum.desc}</p>
                </div>
                <div className="rounded-2xl border border-border bg-secondary-soft px-5 py-4 text-primary">
                  <p className="text-h2 font-bold">{activeAlbum.images.length}</p>
                  <p className="text-body-sm font-semibold text-muted-foreground">?nh trong album</p>
                </div>
              </div>
            </section>

            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 2xl:columns-4">
              {activeAlbum.images.map((image, index) => (
                <m.button
                  key={image}
                  type="button"
                  onClick={() => setViewerImage(image)}
                  aria-label={`M? ?nh ${index + 1} trong album ${activeAlbum.title}`}
                  {...(shouldReduceMotion ? {} : withMotionDelay(slidePreset, Math.min(index * 0.02, 0.14)))}
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                  className={`group relative mb-5 block w-full break-inside-avoid overflow-hidden rounded-3xl border border-border bg-primary-soft shadow-card transition-colors hover:border-primary/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35 ${imageHeights[index % imageHeights.length]}`}
                >
                  <AppImage
                    src={image}
                    alt={`?nh ${index + 1} trong album ${activeAlbum.title}`}
                    fill
                    sizes="(min-width: 1536px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-card/40 bg-card/85 text-primary opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/70 to-transparent p-4 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="text-caption font-bold text-primary-foreground">?nh {index + 1}</span>
                  </div>
                </m.button>
              ))}
            </div>
          </m.div>
        )}
      </AnimatePresence>

      <Dialog open={Boolean(viewerImage && activeAlbum)} onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setViewerImage(null);
        }
      }}>
        {viewerImage && activeAlbum && (
          <AppDialogContent
            layout="fullscreen"
            showCloseButton={false}
            size="media"
            className="flex h-dvh w-full max-w-none flex-col overflow-hidden rounded-none border-0 bg-background/95 p-0 text-foreground shadow-none backdrop-blur-xl sm:rounded-none"
          >
          <m.div
            {...(shouldReduceMotion ? {} : fadePreset)}
            className="flex min-h-dvh flex-col overflow-hidden"
          >
            <DialogTitle className="sr-only">{`Xem ?nh trong album ${activeAlbum.title}`}</DialogTitle>
            <div className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8">
              <div className="min-w-0">
                <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">
                  Thu vi?n Tinh Hoa
                </p>
                <h2 className="mt-1 truncate text-body-sm font-semibold text-foreground sm:text-body">
                  {activeAlbum.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewerImage(null)}
                aria-label="Ðóng trình xem ?nh"
                title="Ðóng trình xem ?nh"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-primary shadow-card transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-24 pt-4 sm:px-8 lg:px-12">
              {activeAlbum.images.length > 1 && (
                <button
                  type="button"
                  onClick={showPreviousImage}
                  aria-label="Xem ?nh tru?c"
                  title="Xem ?nh tru?c"
                  className="absolute left-4 top-1/2 z-20 hidden h-11 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-primary shadow-card transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35 md:flex"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>
              )}
              <m.div
                key={viewerImage}
                {...(shouldReduceMotion ? {} : panelPreset)}
                className="flex h-full w-full items-center justify-center"
              >
                <AppImage
                  src={viewerImage}
                  alt={`?nh ${viewerIndex + 1} trong album ${activeAlbum.title}`}
                  width={1180}
                  height={780}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-auto max-h-[78dvh] w-[min(92vw,1180px)] rounded-3xl border border-border object-contain shadow-card"
                />
              </m.div>
              {activeAlbum.images.length > 1 && (
                <button
                  type="button"
                  onClick={showNextImage}
                  aria-label="Xem ?nh ti?p theo"
                  title="Xem ?nh ti?p theo"
                  className="absolute right-4 top-1/2 z-20 hidden h-11 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-primary shadow-card transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35 md:flex"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              )}
            </div>
          </m.div>
          </AppDialogContent>
        )}
      </Dialog>
    </div>
  );
}
