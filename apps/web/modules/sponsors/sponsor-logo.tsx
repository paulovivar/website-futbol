import type { Sponsor } from "@azogues/domain";
import { cx } from "@azogues/ui";

const SIZE = {
  lg: "h-24 w-56",
  md: "h-16 w-40",
  sm: "h-12 w-28",
} as const;

/**
 * Logo de patrocinador (requisitos: monocromo homogéneo y a color al pasar el
 * cursor o al enfocar). Sin archivo de logo, muestra el nombre.
 * Enlace externo con rel="sponsored" (buena práctica SEO para patrocinios).
 */
export function SponsorLogo({ sponsor, size = "md", tone = "light" }: { sponsor: Sponsor; size?: keyof typeof SIZE; tone?: "light" | "dark" }) {
  const mono = sponsor.logoMono?.url ?? null;
  const color = sponsor.logoColor?.url ?? mono;

  const body =
    mono && color ? (
      <span className={cx("relative block", SIZE[size])}>
        {/* eslint-disable-next-line @next/next/no-img-element -- logos SVG del CMS */}
        <img src={mono} alt="" loading="lazy" className="absolute inset-0 size-full object-contain transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0" />
        {/* eslint-disable-next-line @next/next/no-img-element -- logos SVG del CMS */}
        <img src={color} alt="" loading="lazy" className="absolute inset-0 size-full object-contain opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
        <span className="sr-only">{sponsor.name}</span>
      </span>
    ) : (
      <span
        className={cx(
          "flex items-center justify-center px-3 text-center font-display font-bold uppercase leading-tight",
          SIZE[size],
          size === "sm" ? "text-sm" : "text-lg",
          tone === "dark" ? "text-white/85 group-hover:text-white" : "text-muted group-hover:text-ink",
        )}
      >
        {sponsor.name}
      </span>
    );

  if (!sponsor.websiteUrl) return <span className="group inline-flex">{body}</span>;
  return (
    <a href={sponsor.websiteUrl} target="_blank" rel="sponsored noopener noreferrer" className="group inline-flex no-underline">
      {body}
      <span className="sr-only"> (se abre en una ventana nueva)</span>
    </a>
  );
}
