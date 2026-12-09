import { cx } from "./cx";

/**
 * Imagen con tamaño declarado (evita CLS). Si el archivo aún no está disponible
 * (url null), muestra un respaldo de marca con un texto corto (iniciales o dorsal),
 * como pide la tarjeta de jugador del documento de requisitos ("foto de respaldo si falta").
 */
export function MediaImage({
  url,
  alt,
  ratio,
  fallbackLabel,
  priority = false,
  className,
  sizes,
}: {
  url: string | null;
  alt: string;
  /** Relación de aspecto CSS, p. ej. "16 / 9" o "4 / 5". */
  ratio: string;
  fallbackLabel?: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  if (!url) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cx(
          "relative flex items-center justify-center overflow-hidden bg-brand-dark text-white",
          "bg-[repeating-linear-gradient(135deg,transparent_0_18px,rgb(255_255_255/0.05)_18px_36px)]",
          className,
        )}
        style={{ aspectRatio: ratio }}
      >
        {fallbackLabel ? (
          <span aria-hidden="true" className="font-display text-5xl font-bold uppercase text-white/80">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- los tamaños responsivos los genera el CMS (plan §2.1)
    <img
      src={url}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      sizes={sizes}
      className={cx("h-auto w-full object-cover", className)}
      style={{ aspectRatio: ratio }}
    />
  );
}
