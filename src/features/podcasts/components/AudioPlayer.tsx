"use client";

import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import { CheckCircle2, Pause, Play, Save, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AudioPlayerProps {
  episodeId: string;
  title: string;
  src: string;
  durationSeconds: number;
  onSaveProgress?: (progressSeconds: number, completed: boolean) => void;
  saving?: boolean;
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "--:--";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

export function AudioPlayer({ episodeId, title, src, durationSeconds, onSaveProgress, saving }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(durationSeconds);

  const safeDuration = duration > 0 ? duration : durationSeconds;
  const progressPercent = safeDuration > 0 ? Math.min(100, (progress / safeDuration) * 100) : 0;
  const progressStyle = { "--audio-progress": `${progressPercent}%` } as CSSProperties;

  const handleToggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      await audio.play();
      setPlaying(true);
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    setProgress(value);
    if (audio) {
      audio.currentTime = value;
    }
  };

  const handleSave = (completed = false) => {
    onSaveProgress?.(Math.floor(audioRef.current?.currentTime ?? progress), completed);
  };

  return (
    <div className="overflow-hidden rounded-4xl border border-border bg-card shadow-card" data-episode-id={episodeId}>
      <div className="border-b border-border bg-primary-soft/35 px-5 py-4">
        <div className="flex items-center gap-2 text-caption font-bold uppercase tracking-eyebrow text-primary">
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          Trình phát YOU RADIO
        </div>
      </div>

      <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center">
        <button
          type="button"
          onClick={handleToggle}
          aria-label={playing ? "Tạm dừng tập YOU RADIO" : "Phát tập YOU RADIO"}
          title={playing ? "Tạm dừng" : "Phát"}
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-card transition hover:scale-105 hover:bg-primary-hover active:bg-primary-active focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/35"
        >
          {playing ? <Pause className="h-7 w-7" aria-hidden="true" /> : <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />}
        </button>

        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <p className="text-body-sm font-bold text-muted-foreground">{playing ? "Đang phát" : "Sẵn sàng phát"}</p>
            <h2 className="mt-1 line-clamp-1 text-h4 font-bold tracking-title text-foreground">{title}</h2>
          </div>

          <div className="space-y-2">
            <Input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(safeDuration))}
              value={Math.floor(progress)}
              onChange={(event) => handleSeek(Number(event.target.value))}
              aria-label="Tiến độ nghe"
              className="audio-progress-track h-2 w-full cursor-pointer appearance-none rounded-full border-0 bg-primary-soft p-0 accent-primary shadow-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
              style={progressStyle}
            />
            <div className="flex items-center justify-between text-caption font-bold text-muted-foreground">
              <span>{formatDuration(progress)}</span>
              <span>{formatDuration(safeDuration)}</span>
            </div>
          </div>
        </div>

        {onSaveProgress && (
          <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSave(false)}
              disabled={saving}
              className="h-11 rounded-2xl border-border bg-primary-soft/70 font-bold text-primary hover:bg-primary-soft"
            >
              <Save className="mr-2 h-4 w-4" aria-hidden="true" />
              Lưu tiến độ
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSave(true)}
              disabled={saving}
              className="h-11 rounded-2xl border-primary/20 bg-card font-bold text-primary hover:bg-primary-soft"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" aria-hidden="true" />
              Đã nghe xong
            </Button>
          </div>
        )}
      </div>

      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || durationSeconds)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
        onEnded={() => {
          setPlaying(false);
          handleSave(true);
        }}
      />
    </div>
  );
}
