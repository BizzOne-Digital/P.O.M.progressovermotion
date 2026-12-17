"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronUp, Pause, Play, X } from "lucide-react";

type Links = { spotify: string; appleMusic: string; youtube: string; instagram: string };
const LABELS: [keyof Links, string][] = [["spotify", "Spotify"], ["appleMusic", "Apple Music"], ["youtube", "YouTube"], ["instagram", "Instagram"]];

/** Track player. Starts automatically (or on the first click/tap/key if the browser blocks autoplay with sound).
 *  If the visitor pauses or closes it, that choice is remembered and it will not auto-start again. */
export function MusicPlayer({ url, title, artist, links }: { url: string; title?: string; artist?: string; links?: Links }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => { if (sessionStorage.getItem("pom_music_hidden")) setHidden(true); }, []);
  useEffect(() => {
    const a = audio.current;
    if (!a || localStorage.getItem("pom_music_off")) return;
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    const start = () => {
      events.forEach((e) => window.removeEventListener(e, start));
      if (localStorage.getItem("pom_music_off") || !a.paused) return;
      a.play().then(() => setPlaying(true)).catch(() => {});
    };
    a.play().then(() => setPlaying(true)).catch(() => events.forEach((e) => window.addEventListener(e, start, { once: true })));
    return () => events.forEach((e) => window.removeEventListener(e, start));
  }, [hidden]);
  if (!url || hidden) return null;
  const available = LABELS.filter(([k]) => links?.[k]);
  const label = [title, artist].filter(Boolean).join(" — ");
  const toggle = () => {
    const a = audio.current; if (!a) return;
    if (a.paused) { localStorage.removeItem("pom_music_off"); a.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); }
    else { a.pause(); setPlaying(false); localStorage.setItem("pom_music_off", "1"); }
  };
  const close = () => { audio.current?.pause(); setPlaying(false); setHidden(true); sessionStorage.setItem("pom_music_hidden", "1"); localStorage.setItem("pom_music_off", "1"); };
  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-[calc(100vw-2rem)] text-white">
      {open && available.length > 0 && (
        <div id="music-links" className="mb-2 w-64 bg-ink p-4 shadow-lg">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/60">Listen to {artist || "the artist"}</p>
          <ul className="mt-3 space-y-2">
            {available.map(([k, name]) => (
              <li key={k}><a href={links![k]} target="_blank" rel="noopener noreferrer" className="link-underline text-[14px]">{name} ↗</a></li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex h-12 items-center bg-ink shadow-lg">
        <button onClick={toggle} aria-pressed={playing} aria-label={playing ? "Pause music" : `Play ${label || "music"}`} className="flex h-full items-center gap-3 px-4 hover:bg-deep">
          {playing ? <Pause size={15} /> : <Play size={15} />}
          <span className="max-w-[170px] truncate text-[11px] font-semibold uppercase tracking-[0.16em]">{playing ? "Now playing" : "Play"}{label ? ` — ${label}` : ""}</span>
          {playing && <span aria-hidden className="flex h-3 items-end gap-[2px]">{[0, 1, 2].map((i) => <span key={i} className="w-[2px] animate-pulse bg-white" style={{ height: `${6 + i * 3}px`, animationDelay: `${i * 0.15}s` }} />)}</span>}
        </button>
        {available.length > 0 && (
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="music-links" aria-label="Artist links" className="grid h-full w-10 place-items-center border-l border-line-dark hover:bg-deep">
            <ChevronUp size={15} className={open ? "" : "rotate-180"} />
          </button>
        )}
        <button onClick={close} aria-label="Close music player" className="grid h-full w-10 place-items-center border-l border-line-dark hover:bg-deep"><X size={14} /></button>
      </div>
      <audio ref={audio} src={url} preload="auto" loop />
    </div>
  );
}
