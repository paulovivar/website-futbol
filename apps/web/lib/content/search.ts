import "server-only";

import { POSITION_LABEL, type PageBlock } from "@azogues/domain";
import { formatDate } from "../format";
import {
  allPageSlugs,
  getAcademyCategories,
  getPage,
  getSquad,
  getStaff,
  listGalleries,
  listMatches,
  listPosts,
  listVideos,
} from "./repository";

/**
 * Búsqueda global (requisitos: «búsqueda global en el MVP»). En lugar de un
 * índice aparte, recorre lo que ya devuelven las funciones públicas del
 * repositorio: así hereda sus reglas (solo publicado, nunca menores, nada de
 * borradores) sin repetirlas. Con unos cientos de filas es instantáneo; si el
 * archivo crece a miles de noticias, pasar a búsqueda de texto en Postgres.
 */

export type SearchGroup = "Noticias" | "Primer equipo" | "Partidos" | "Multimedia" | "Club y páginas" | "Cantera";

export interface SearchResult {
  group: SearchGroup;
  title: string;
  href: string;
  detail: string | null;
  score: number;
}

/** Minúsculas y sin tildes: «Guamán» = «guaman». */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function blocksText(blocks: PageBlock[]): string {
  return blocks
    .map((b) => ("text" in b ? b.text : "items" in b ? b.items.map((i) => (typeof i === "string" ? i : i.localidad)).join(" ") : b.label))
    .join(" ");
}

/** Puntuación: todas las palabras deben aparecer; el título pesa más. */
function score(terms: string[], title: string, body: string): number {
  const t = normalize(title);
  const b = normalize(body);
  let total = 0;
  for (const term of terms) {
    if (t.includes(term)) total += t.startsWith(term) || t.includes(` ${term}`) ? 3 : 2;
    else if (b.includes(term)) total += 1;
    else return 0;
  }
  return total;
}

export async function searchSite(query: string, limit = 40): Promise<SearchResult[]> {
  const terms = normalize(query)
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .slice(0, 6);
  if (terms.length === 0) return [];

  const [posts, squad, technical, medical, upcoming, results, galleries, videos, academy, pageSlugs] = await Promise.all([
    listPosts(),
    getSquad(),
    getStaff("technical"),
    getStaff("medical"),
    listMatches({ kind: "upcoming" }),
    listMatches({ kind: "results" }),
    listGalleries(),
    listVideos(),
    getAcademyCategories(),
    allPageSlugs(),
  ]);
  const pages = (await Promise.all(pageSlugs.filter((s) => /^(club|legales|aficion|cantera|patrocinadores)\//.test(s)).map(getPage))).filter(
    (p) => p !== null,
  );

  const out: SearchResult[] = [];
  const add = (group: SearchGroup, title: string, href: string, detail: string | null, body = "") => {
    const s = score(terms, title, `${detail ?? ""} ${body}`);
    if (s > 0) out.push({ group, title, href, detail, score: s });
  };

  for (const p of posts) add("Noticias", p.title, p.href, `${p.category.name} · ${formatDate(p.publishedAt)}`, p.excerpt ?? "");

  for (const m of squad.members) {
    const position = m.position ? POSITION_LABEL[m.position].singular : "Jugador";
    add("Primer equipo", m.knownAs ?? m.fullName, `/equipo/jugadores/${m.slug}`, [m.shirtNumber ? `#${m.shirtNumber}` : null, position].filter(Boolean).join(" · "), m.fullName);
  }
  for (const m of [...technical.members, ...medical.members]) {
    add("Primer equipo", m.knownAs ?? m.fullName, `/equipo/cuerpo-tecnico/${m.slug}`, "Cuerpo técnico y médico", m.fullName);
  }

  for (const m of [...upcoming, ...results]) {
    const title = `${m.homeClub.name} vs. ${m.awayClub.name}`;
    const when = m.kickoffAt ? formatDate(m.kickoffAt) : "Fecha por confirmar";
    add("Partidos", title, m.href, [m.competition?.name, m.matchday, when].filter(Boolean).join(" · "), `${m.homeClub.shortName} ${m.awayClub.shortName} ${m.venue ?? ""}`);
  }

  for (const g of galleries) add("Multimedia", g.title, g.href, `Galería · ${g.photoCount} fotos`);
  for (const v of videos) add("Multimedia", v.title, "/multimedia/videos", "Video", v.description ?? "");

  for (const c of academy) add("Cantera", c.name, `/cantera/${c.slug}`, "Categoría formativa");

  for (const p of pages) add("Club y páginas", p.title, `/${p.slug}`, p.seoDescription, blocksText(p.blocks));

  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}
