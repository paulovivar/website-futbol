"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaAsset } from "@azogues/domain";
import { MediaImage } from "@azogues/ui";

type Photo = { image: MediaAsset; caption: string | null };

const SWIPE_PX = 50;

/**
 * Rejilla de miniaturas y visor a pantalla completa (requisitos: «gestos de
 * deslizar en móvil, crédito del fotógrafo»).
 *
 * Usa <dialog> nativo: atrapa el foco, cierra con Esc y devuelve el foco a la
 * miniatura que lo abrió sin código extra. Sin JavaScript, las miniaturas
 * siguen visibles (la rejilla se pinta en el servidor).
 */
export function GalleryViewer({ title, photos }: { title: string; photos: Photo[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  const open = (i: number) => {
    setCurrent(i);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const step = useCallback((delta: number) => setCurrent((i) => (i === null ? i : (i + delta + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setCurrent(null);
    el.addEventListener("keydown", onKey);
    el.addEventListener("close", onClose);
    return () => {
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("close", onClose);
    };
  }, [step]);

  const photo = current === null ? null : photos[current];
  const navButton = "inline-flex min-h-12 min-w-12 items-center justify-center bg-white/10 px-4 font-display text-lg font-bold uppercase text-white hover:bg-white/25";

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 tablet:grid-cols-3 desktop:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.image.id}>
            <button type="button" onClick={() => open(i)} className="block w-full cursor-zoom-in" aria-label={`Ver foto ${i + 1} de ${photos.length}${p.caption ? `: ${p.caption}` : ""}`}>
              <MediaImage url={p.image.url} alt="" ratio="4 / 3" fallbackLabel={String(i + 1)} sizes="(min-width: 1025px) 25vw, (min-width: 641px) 33vw, 50vw" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={`Visor de fotos: ${title}`}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-white backdrop:bg-ink/95"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          const end = e.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start === null || end === undefined) return;
          if (end - start > SWIPE_PX) step(-1);
          if (start - end > SWIPE_PX) step(1);
        }}
      >
        {photo ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 p-3">
              <p aria-live="polite" className="font-display text-lg font-bold uppercase">
                {(current ?? 0) + 1} / {photos.length}
              </p>
              <button type="button" onClick={close} className={navButton} autoFocus>
                Cerrar<span className="sr-only"> visor</span>
              </button>
            </div>
            <figure className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col items-center justify-center gap-3 px-3">
              {/* w-full: el respaldo sin archivo es un div; con w-auto mediría 0 de ancho. */}
              <MediaImage
                url={photo.image.url}
                alt={photo.image.alt || photo.caption || `Foto ${(current ?? 0) + 1} de ${title}`}
                ratio={photo.image.width && photo.image.height ? `${photo.image.width} / ${photo.image.height}` : "3 / 2"}
                fallbackLabel={String((current ?? 0) + 1)}
                priority
                className="max-h-[70dvh] w-full object-contain"
              />
              <figcaption className="text-center">
                {photo.caption ? <span className="block text-lg">{photo.caption}</span> : null}
                {photo.image.credit ? <span className="block text-sm text-white/75">Foto: {photo.image.credit}</span> : null}
              </figcaption>
            </figure>
            {photos.length > 1 ? (
              <div className="flex justify-between gap-4 p-3">
                <button type="button" onClick={() => step(-1)} className={navButton}>
                  <span aria-hidden="true">←</span> Anterior
                </button>
                <button type="button" onClick={() => step(1)} className={navButton}>
                  Siguiente <span aria-hidden="true">→</span>
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
