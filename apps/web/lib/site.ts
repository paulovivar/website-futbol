export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Secciones publicadas hasta ahora. Las demás entradas del menú existen en el
 * CMS pero llegan en entregas siguientes (F3: D → A → B/F/G/H/I).
 */
const LIVE_SECTIONS = ["/noticias", "/equipo", "/partidos"];

export function isLive(href: string): boolean {
  return href === "/" || LIVE_SECTIONS.some((s) => href === s || href.startsWith(`${s}/`));
}
