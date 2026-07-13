"use client";

import { useRef, useState } from "react";
import { Pause, Play, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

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

  const handleSave = (completed = false) => {
    onSaveProgress?.(Math.floor(audioRef.current?.currentTime ?? progress), completed);
  };

  return (
    <div className="rounded-[28px] border border-emerald-100 bg-emerald-950 p-5 text-white shadow-sm" data-episode-id={episodeId}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-200">Trình phát YOU RADIO</p>
          <h2 className="mt-2 text-xl font-bold leading-tight">{title}</h2>
          <p className="mt-1 text-sm text-emerald-100">Thời lượng: {formatDuration(durationSeconds)}</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" onClick={handleToggle} className="rounded-2xl bg-white text-emerald-950 hover:bg-emerald-50">
            {playing ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
            {playing ? "Tạm dừng" : "Phát"}
          </Button>
          {onSaveProgress && (
            <Button type="button" variant="outline" onClick={() => handleSave(false)} disabled={saving} className="rounded-2xl border-white/30 bg-white/10 text-white hover:bg-white/20">
              <Save className="mr-2 h-4 w-4" />
              Lưu tiến độ
            </Button>
          )}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={src}
        className="mt-5 w-full accent-emerald-300"
        controls
        preload="metadata"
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
