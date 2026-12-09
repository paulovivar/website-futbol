"use client";

import { useState } from "react";

/**
 * Fachada de YouTube (plan: «videos con fachada»). El reproductor real pesa
 * ~1 MB y deja cookies de terceros; aquí solo se carga si el visitante pulsa
 * reproducir, y desde youtube-nocookie.com. No pide la miniatura a YouTube
 * para no hacer peticiones a terceros antes del clic.
 */
export function YouTubeFacade({ youtubeId, title }: { youtubeId: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="aspect-video w-full border-0 bg-ink"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative flex aspect-video w-full items-center justify-center bg-brand-dark bg-[repeating-linear-gradient(135deg,transparent_0_18px,rgb(255_255_255/0.05)_18px_36px)] text-white"
    >
      <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-accent text-2xl text-ink transition-transform group-hover:scale-110">
        ▶
      </span>
      <span className="sr-only">Reproducir video: {title}</span>
      <span className="absolute bottom-2 left-2 bg-ink/85 px-2 py-1 text-xs text-white/85">Se carga desde YouTube al reproducir</span>
    </button>
  );
}
