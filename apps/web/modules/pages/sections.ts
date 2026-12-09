import type { HubLink } from "./hub-links";

/**
 * Páginas de cada sección. Alimentan el submenú (layout) y la portada de la
 * sección. Una página nueva se añade aquí una sola vez.
 */
export const CLUB_LINKS: HubLink[] = [
  { href: "/club/historia", label: "Historia", description: "De la fundación en 2005 a hoy: hitos, palmarés y figuras." },
  { href: "/club/identidad", label: "Identidad", description: "Escudo, colores, apodo e himno." },
  { href: "/club/mision-vision", label: "Misión y visión", description: "Lo que nos mueve como club." },
  { href: "/club/directiva", label: "Directiva", description: "Quienes dirigen la institución." },
  { href: "/club/instalaciones", label: "Instalaciones", description: "Estadio Jorge Andrade Cantos y cómo llegar." },
  { href: "/club/contacto", label: "Contacto", description: "Correos por área, teléfono y horarios." },
];

export const MULTIMEDIA_LINKS: HubLink[] = [
  { href: "/multimedia/galerias", label: "Galerías", description: "Fotos de partidos, entrenamientos y la hinchada." },
  { href: "/multimedia/videos", label: "Videos", description: "Resúmenes, entrevistas y ruedas de prensa." },
];

export const AFICION_LINKS: HubLink[] = [
  { href: "/aficion/entradas", label: "Entradas", description: "Precios, puntos de venta y normas del estadio." },
  { href: "/aficion/hinchas", label: "Hinchas", description: "Barras, peñas y código de conducta." },
  { href: "/aficion/tienda", label: "Tienda", description: "Productos oficiales del club." },
  { href: "/aficion/redes", label: "Redes sociales", description: "Sigue al club en todas sus redes." },
];

/** Para SectionSubnav: sin descripción. */
export function subnavItems(links: HubLink[]) {
  return links.map(({ href, label }) => ({ href, label, match: [href] }));
}
