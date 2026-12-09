import "server-only";

import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import postgres from "postgres";
import type { Tables } from "./tables";

/**
 * Carga la instantánea de tablas del esquema cms.
 *
 * - Con DATABASE_URL: lee Supabase (conexión de solo lectura; el sitio nunca escribe).
 *   Ya en SQL se excluye lo no publicado y la fecha de nacimiento de menores.
 * - Sin DATABASE_URL: lee assets/seed/cms.json (datos de desarrollo).
 *
 * En ambos casos el repositorio vuelve a aplicar las reglas de visibilidad.
 */
export const loadTables = cache(async (): Promise<Tables> => {
  const url = process.env.DATABASE_URL;
  return url ? loadFromPostgres(url) : loadFromSeed();
});

async function loadFromSeed(): Promise<Tables> {
  return JSON.parse(await readFile(await seedPath(), "utf8")) as Tables;
}

/**
 * Busca assets/seed/cms.json subiendo desde el directorio de trabajo: el
 * servidor puede arrancar desde la raíz del monorepo o desde apps/web.
 */
async function seedPath(): Promise<string> {
  if (process.env.SEED_PATH) return process.env.SEED_PATH;
  let dir = process.cwd();
  for (let i = 0; i < 4; i++) {
    const candidate = path.join(dir, "assets", "seed", "cms.json");
    if (await exists(candidate)) return candidate;
    dir = path.dirname(dir);
  }
  throw new Error("No se encontró assets/seed/cms.json. Define DATABASE_URL o SEED_PATH.");
}

async function exists(file: string): Promise<boolean> {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

const VISIBLE = "status in ('published', 'scheduled') and published_at <= now()";

async function loadFromPostgres(url: string): Promise<Tables> {
  // prepare: false → compatible con el pooler de Supabase (plan §2.3).
  const sql = postgres(url, { max: 1, prepare: false, idle_timeout: 5, connect_timeout: 10 });
  try {
    const [settings, navigation, media, seasons, teams, clubs, people, memberships, stats, matches, lineups, categories, tags, posts, postTags, postPeople] =
      await Promise.all([
        sql`select site_name, default_seo_title, default_seo_desc, social_links, contact from cms.site_settings limit 1`,
        sql`select main_menu, footer_menu, mobile_bar from cms.navigation limit 1`,
        sql`select id, filename, mime_type, width, height, alt, credit from cms.media where mime_type like 'image/%'`,
        sql`select id, name, starts_on::text, ends_on::text, is_current from cms.seasons`,
        sql`select id, name, slug, kind, sort_order from cms.teams`,
        sql`select id, name, short_name, slug, crest_id, city, stadium, is_own_club from cms.clubs`,
        sql`select id, first_name, last_name, known_as, slug, photo_id,
                   case when is_minor then null else birth_date::text end as birth_date,
                   nationality, birthplace, height_cm, biography, is_minor, status, published_at
            from cms.people where ${sql.unsafe(VISIBLE)}`,
        sql`select id, person_id, team_id, season_id, role, position, shirt_number from cms.squad_memberships`,
        sql`select person_id, season_id, team_id, appearances, starts, minutes, goals, assists, yellow_cards, red_cards from cms.player_season_stats`,
        sql`select id, slug, season_id, home_club_id, away_club_id, kickoff_at, venue, matchday, match_status,
                   home_score, away_score, status, published_at
            from cms.matches where ${sql.unsafe(VISIBLE)}`,
        sql`select match_id, person_id, is_starter, shirt_number from cms.lineups`,
        sql`select id, name, slug, color, sort_order from cms.categories`,
        sql`select id, name, slug from cms.tags`,
        sql`select id, title, slug, excerpt, body, category_id, featured_image_id, related_match_id,
                   seo_title, seo_description, status, published_at
            from cms.posts where ${sql.unsafe(VISIBLE)}`,
        sql`select post_id, tag_id from cms.post_tags`,
        sql`select post_id, person_id from cms.post_people`,
      ]);

    return {
      site_settings: settings[0] as unknown as Tables["site_settings"],
      navigation: navigation[0] as unknown as Tables["navigation"],
      media: [...media] as unknown as Tables["media"],
      seasons: [...seasons] as unknown as Tables["seasons"],
      teams: [...teams] as unknown as Tables["teams"],
      clubs: [...clubs] as unknown as Tables["clubs"],
      people: toIso([...people], "published_at") as unknown as Tables["people"],
      squad_memberships: [...memberships] as unknown as Tables["squad_memberships"],
      player_season_stats: [...stats] as unknown as Tables["player_season_stats"],
      matches: toIso(toIso([...matches], "kickoff_at"), "published_at") as unknown as Tables["matches"],
      lineups: [...lineups] as unknown as Tables["lineups"],
      categories: [...categories] as unknown as Tables["categories"],
      tags: [...tags] as unknown as Tables["tags"],
      posts: toIso([...posts], "published_at") as unknown as Tables["posts"],
      post_tags: [...postTags] as unknown as Tables["post_tags"],
      post_people: [...postPeople] as unknown as Tables["post_people"],
    };
  } finally {
    await sql.end({ timeout: 5 });
  }
}

/** postgres.js devuelve Date en columnas timestamptz; el resto del sitio trabaja con ISO. */
function toIso<T extends Record<string, unknown>>(rows: T[], key: string): T[] {
  return rows.map((row) => {
    const value = row[key];
    return value instanceof Date ? { ...row, [key]: value.toISOString() } : row;
  });
}
