"use client";
import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/** Opt-in background track. Never autoplays (browsers block it and it hurts UX); loads only when played. */
export function MusicPlayer({ url, title }: { url: string; title?: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  if (!url) return null;
  const toggle = () => {
    const a = audio.current; if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); else { a.pause(); setPlaying(false); }
  };
  return (
    <div className="fixed bottom-4 left-4 z-40">
      <button onClick={toggle} aria-pressed={playing} aria-label={playing ? "Pause music" : `Play music${title ? `: ${title}` : ""}`}
        className="flex h-11 items-center gap-3 bg-ink px-4 text-white shadow-lg transition-colors hover:bg-deep">
        {playing ? <Pause size={15} /> : <Play size={15} />}
        <span className="max-w-[180px] truncate text-[11px] font-semibold uppercase tracking-[0.18em]">{playing ? "Now playing" : "Play"}{title ? ` — ${title}` : ""}</span>
      </button>
      <audio ref={audio} src={url} preload="none" loop onEnded={() => setPlaying(false)} />
    </div>
  );
}
