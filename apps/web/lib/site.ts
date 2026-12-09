export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Secciones publicadas hasta ahora. Las demás entradas del menú existen en el
 * CMS pero llegan en la Entrega 5 (sala de prensa y legales).
 */
const LIVE_SECTIONS = ["/noticias", "/equipo", "/partidos", "/club", "/multimedia", "/cantera", "/aficion", "/patrocinadores"];

export function isLive(href: string): boolean {
  return href === "/" || LIVE_SECTIONS.some((s) => href === s || href.startsWith(`${s}/`));
}
