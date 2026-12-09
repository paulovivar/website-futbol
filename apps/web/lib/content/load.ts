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
  return url ? cachedFromPostgres(url) : loadFromSeed();
});

/**
 * React cache() solo dura una petición. Sin esto, cada página abriría su propia
 * conexión: el build pre-genera ~50 páginas en paralelo y agotaba el Session
 * pooler de Supabase (EMAXCONNSESSION, pool_size 15).
 *
 * Por proceso: un único cliente (1 conexión) y una instantánea compartida que
 * dura SNAPSHOT_TTL_MS. Así el build usa como mucho 1 conexión por worker y,
 * en producción, una regeneración ISR lee datos con a lo sumo 15 s de retraso.
 * Una carga fallida no se guarda: la siguiente petición reintenta.
 */
const SNAPSHOT_TTL_MS = 15_000;
let snapshot: { at: number; data: Promise<Tables> } | null = null;
let client: postgres.Sql | null = null;

function cachedFromPostgres(url: string): Promise<Tables> {
  const now = Date.now();
  if (!snapshot || now - snapshot.at > SNAPSHOT_TTL_MS) {
    const data = loadFromPostgres(url);
    const entry = { at: now, data };
    snapshot = entry;
    data.catch(() => {
      if (snapshot === entry) snapshot = null;
    });
  }
  return snapshot.data;
}

function getClient(url: string): postgres.Sql {
  if (!client) {
    // prepare: false → compatible con el pooler de Supabase (plan §2.3).
    // TLS obligatorio salvo contra una base local.
    // idle_timeout: la conexión se cierra sola si no se usa; el cliente reconecta al volver a consultar.
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    client = postgres(url, { max: 1, prepare: false, idle_timeout: 20, connect_timeout: 10, ssl: local ? false : "require" });
  }
  return client;
}

async function loadFromSeed(): Promise<Tables> {
  // turbopackIgnore: el JSON de ejemplo es solo para desarrollo; no debe
  // arrastrar todo el proyecto a la salida standalone de producción.
  const file = await seedPath();
  return JSON.parse(await readFile(/* turbopackIgnore: true */ file, "utf8")) as Tables;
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
    await access(/* turbopackIgnore: true */ file);
    return true;
  } catch {
    return false;
  }
}

/** Misma regla que isVisible() del repositorio, con alias de tabla opcional. */
function visible(alias = ""): string {
  const p = alias ? `${alias}.` : "";
  return `${p}status in ('published', 'scheduled') and ${p}published_at <= now()`;
}
const VISIBLE = visible();

async function loadFromPostgres(url: string): Promise<Tables> {
  const sql = getClient(url);
  // Las 32 consultas van en paralelo pero por la misma conexión (max: 1): postgres.js las encola.
  {
    const [
      settings,
      navigation,
      home,
      media,
      seasons,
      teams,
      clubs,
      people,
      memberships,
      stats,
      competitions,
      phases,
      matches,
      events,
      lineups,
      standings,
      categories,
      tags,
      posts,
      postTags,
      postPeople,
      pages,
      galleries,
      galleryItems,
      videos,
      timeline,
      academy,
      products,
      sponsors,
      board,
      pressKits,
      pressKitFiles,
    ] = await Promise.all([
        sql`select site_name, default_seo_title, default_seo_desc, social_links, contact from cms.site_settings limit 1`,
        sql`select main_menu, footer_menu, mobile_bar from cms.navigation limit 1`,
        sql`select pinned_post_id, quick_links from cms.home limit 1`,
        // Imágenes, más los archivos de un kit de prensa publicado. Nunca otros
        // documentos (p. ej. autorizaciones de menores; la RLS también los bloquea).
        sql`select id, filename, mime_type, filesize, width, height, alt, credit from cms.media
            where mime_type like 'image/%'
               or id in (select f.media_id from cms.press_kit_files f join cms.press_kits k on k.id = f.press_kit_id where k.status = 'published')`,
        sql`select id, name, starts_on::text, ends_on::text, is_current from cms.seasons`,
        sql`select id, name, slug, kind, sort_order from cms.teams`,
        sql`select id, name, short_name, slug, crest_id, city, stadium, is_own_club from cms.clubs`,
        // Vista del rol web_lector (supabase-web-lector.sql): ya filtra lo
        // publicado y anula la fecha de nacimiento de menores.
        sql`select id, first_name, last_name, known_as, slug, photo_id, birth_date::text as birth_date,
                   nationality, birthplace, height_cm, biography, is_minor, status, published_at
            from cms.people_public`,
        sql`select id, person_id, team_id, season_id, role, position, shirt_number from cms.squad_memberships`,
        sql`select person_id, season_id, team_id, appearances, starts, minutes, goals, assists, yellow_cards, red_cards from cms.player_season_stats`,
        sql`select id, name, slug, category, regulations from cms.competitions`,
        sql`select id, competition_id, season_id, name, format, sort_order from cms.phases`,
        sql`select id, slug, phase_id, season_id, team_id, home_club_id, away_club_id, kickoff_at, venue, matchday,
                   match_status, home_score, away_score, preview, report, tickets_url, status, published_at
            from cms.matches where ${sql.unsafe(VISIBLE)}`,
        sql`select e.id, e.match_id, e.minute, e.added_time, e.event_type, e.club_id, e.person_id, e.player_name, e.note
            from cms.match_events e join cms.matches m on m.id = e.match_id
            where ${sql.unsafe(visible("m"))}`,
        sql`select l.match_id, l.person_id, l.is_starter, l.shirt_number, l.position, l.is_captain, l.sort_order
            from cms.lineups l join cms.matches m on m.id = l.match_id
            where ${sql.unsafe(visible("m"))}`,
        sql`select phase_id, club_id, position, played, won, drawn, lost, goals_for, goals_against,
                   goal_difference, points, updated_at
            from cms.standings`,
        sql`select id, name, slug, color, sort_order from cms.categories`,
        sql`select id, name, slug from cms.tags`,
        sql`select id, title, slug, excerpt, body, category_id, featured_image_id, related_match_id,
                   seo_title, seo_description, status, published_at
            from cms.posts where ${sql.unsafe(VISIBLE)}`,
        sql`select post_id, tag_id from cms.post_tags`,
        sql`select post_id, person_id from cms.post_people`,
        // Entrega 4. Las columnas date van como texto (YYYY-MM-DD): un Date
        // de JavaScript las movería de día según la zona horaria.
        sql`select id, title, slug, blocks, seo_title, seo_description, status, published_at
            from cms.pages where ${sql.unsafe(VISIBLE)}`,
        sql`select id, title, slug, event_date::text, cover_id, related_match_id, status, published_at
            from cms.galleries where ${sql.unsafe(VISIBLE)}`,
        sql`select i.gallery_id, i.media_id, i.sort_order, i.caption
            from cms.gallery_items i join cms.galleries g on g.id = i.gallery_id
            where ${sql.unsafe(visible("g"))}`,
        sql`select id, title, slug, youtube_id, kind, description, related_match_id, status, published_at
            from cms.videos where ${sql.unsafe(VISIBLE)}`,
        sql`select id, event_date::text, title, description, kind, image_id, status
            from cms.timeline_events where status = 'published'`,
        sql`select id, team_id, name, slug, min_age, max_age, schedule, enrollment_info, contact_email, contact_phone, status
            from cms.academy_categories where status = 'published'`,
        sql`select id, name, slug, description, image_id, reference_price::float8 as reference_price, where_to_buy, sort_order, status
            from cms.products where status = 'published'`,
        sql`select id, name, tier, logo_mono_id, logo_color_id, website_url, sort_order, is_active
            from cms.sponsors where is_active`,
        sql`select id, person_id, position, starts_on::text, ends_on::text, sort_order
            from cms.board_members where ends_on is null or ends_on >= current_date`,
        // Entrega 5
        sql`select id, title, description, status, created_at from cms.press_kits where status = 'published'`,
        sql`select f.press_kit_id, f.media_id, f.sort_order
            from cms.press_kit_files f join cms.press_kits k on k.id = f.press_kit_id where k.status = 'published'`,
      ]);

    return {
      site_settings: settings[0] as unknown as Tables["site_settings"],
      navigation: navigation[0] as unknown as Tables["navigation"],
      home: (home[0] ?? { pinned_post_id: null, quick_links: [] }) as unknown as Tables["home"],
      media: [...media] as unknown as Tables["media"],
      seasons: [...seasons] as unknown as Tables["seasons"],
      teams: [...teams] as unknown as Tables["teams"],
      clubs: [...clubs] as unknown as Tables["clubs"],
      people: toIso([...people], "published_at") as unknown as Tables["people"],
      squad_memberships: [...memberships] as unknown as Tables["squad_memberships"],
      player_season_stats: [...stats] as unknown as Tables["player_season_stats"],
      competitions: [...competitions] as unknown as Tables["competitions"],
      phases: [...phases] as unknown as Tables["phases"],
      matches: toIso(toIso([...matches], "kickoff_at"), "published_at") as unknown as Tables["matches"],
      match_events: [...events] as unknown as Tables["match_events"],
      lineups: [...lineups] as unknown as Tables["lineups"],
      standings: toIso([...standings], "updated_at") as unknown as Tables["standings"],
      categories: [...categories] as unknown as Tables["categories"],
      tags: [...tags] as unknown as Tables["tags"],
      posts: toIso([...posts], "published_at") as unknown as Tables["posts"],
      post_tags: [...postTags] as unknown as Tables["post_tags"],
      post_people: [...postPeople] as unknown as Tables["post_people"],
      pages: toIso([...pages], "published_at") as unknown as Tables["pages"],
      galleries: toIso([...galleries], "published_at") as unknown as Tables["galleries"],
      gallery_items: [...galleryItems] as unknown as Tables["gallery_items"],
      videos: toIso([...videos], "published_at") as unknown as Tables["videos"],
      timeline_events: [...timeline] as unknown as Tables["timeline_events"],
      academy_categories: [...academy] as unknown as Tables["academy_categories"],
      products: [...products] as unknown as Tables["products"],
      sponsors: [...sponsors] as unknown as Tables["sponsors"],
      board_members: [...board] as unknown as Tables["board_members"],
      press_kits: toIso([...pressKits], "created_at") as unknown as Tables["press_kits"],
      press_kit_files: [...pressKitFiles] as unknown as Tables["press_kit_files"],
    };
  }
}

/** postgres.js devuelve Date en columnas timestamptz; el resto del sitio trabaja con ISO. */
function toIso<T extends Record<string, unknown>>(rows: T[], key: string): T[] {
  return rows.map((row) => {
    const value = row[key];
    return value instanceof Date ? { ...row, [key]: value.toISOString() } : row;
  });
}
