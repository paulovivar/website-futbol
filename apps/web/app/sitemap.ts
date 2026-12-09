import type { MetadataRoute } from "next";
import {
  allFirstTeamSlugs,
  allMatchParams,
  allPageSlugs,
  allPostParams,
  getAcademyCategories,
  listGalleries,
  listPosts,
  matchHref,
} from "@/lib/content/repository";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;

/** Rutas fijas del sitio (las que no dependen de una fila del CMS). */
const STATIC_ROUTES = [
  "/",
  "/noticias",
  "/noticias/comunicados",
  "/equipo",
  "/equipo/plantilla",
  "/equipo/cuerpo-tecnico",
  "/equipo/cuerpo-medico",
  "/equipo/estadisticas",
  "/partidos",
  "/partidos/calendario",
  "/partidos/resultados",
  "/partidos/tabla",
  "/partidos/competiciones",
  "/club",
  "/club/historia",
  "/club/directiva",
  "/club/contacto",
  "/multimedia",
  "/multimedia/galerias",
  "/multimedia/videos",
  "/cantera",
  "/cantera/formacion",
  "/aficion",
  "/aficion/entradas",
  "/aficion/hinchas",
  "/aficion/tienda",
  "/aficion/redes",
  "/patrocinadores",
  "/patrocinadores/patrocina",
  "/prensa",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [posts, postParams, matches, players, staff, galleries, academy, pages] = await Promise.all([
    listPosts(),
    allPostParams(),
    allMatchParams(),
    allFirstTeamSlugs("players"),
    allFirstTeamSlugs("staff"),
    listGalleries(),
    getAcademyCategories(),
    allPageSlugs(),
  ]);
  const postDate = new Map(posts.map((p) => [p.slug, p.publishedAt]));

  const paths = new Map<string, string | undefined>();
  for (const route of STATIC_ROUTES) paths.set(route, undefined);
  for (const { year, month, slug } of postParams) paths.set(`/noticias/${year}/${month}/${slug}`, postDate.get(slug));
  for (const { temporada, slug } of matches) paths.set(matchHref(temporada, slug), undefined);
  for (const slug of players) paths.set(`/equipo/jugadores/${slug}`, undefined);
  for (const slug of staff) paths.set(`/equipo/cuerpo-tecnico/${slug}`, undefined);
  for (const g of galleries) paths.set(g.href, g.date ?? undefined);
  for (const c of academy) paths.set(`/cantera/${c.slug}`, undefined);
  // Solo las páginas editables con ruta dinámica propia (club/*, legales/*).
  for (const slug of pages) if (/^(club|legales)\//.test(slug)) paths.set(`/${slug}`, undefined);

  return [...paths].map(([path, lastModified]) => ({
    url: `${base}${path === "/" ? "" : path}`,
    lastModified,
  }));
}
