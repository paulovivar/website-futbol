export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Secciones publicadas. Un enlace del CMS a otra ruta no se muestra en los menús
 * (evita enlaces rotos si alguien crea un menú antes que la página).
 */
const LIVE_SECTIONS = ["/noticias", "/equipo", "/partidos", "/club", "/multimedia", "/cantera", "/aficion", "/patrocinadores", "/prensa", "/legales"];

export function isLive(href: string): boolean {
  return href === "/" || LIVE_SECTIONS.some((s) => href === s || href.startsWith(`${s}/`));
}
