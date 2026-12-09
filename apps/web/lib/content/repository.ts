import "server-only";

import {
  MEDICAL_STAFF_ROLES,
  POSITION_ORDER,
  TECHNICAL_STAFF_ROLES,
  type Category,
  type Club,
  type MatchSummary,
  type MediaAsset,
  type PersonProfile,
  type PersonSummary,
  type PlayerSeasonStats,
  type Post,
  type PostSummary,
  type Season,
  type SquadMember,
  type SquadRole,
} from "@azogues/domain";
import { yearMonth } from "../format";
import { loadTables } from "./load";
import type { ClubRow, MatchRow, MediaRow, PersonRow, PostRow, Tables } from "./tables";

// ---------------------------------------------------------------------------
// Reglas de visibilidad (plan §4): se aplican aquí aunque el SQL ya filtre.
// ---------------------------------------------------------------------------

/**
 * Publicado, o programado cuya hora ya llegó.
 * Un solo parámetro a propósito: se pasa directo a Array.filter, que entrega el
 * índice como segundo argumento.
 */
function isVisible(row: { status: string; published_at: string | null }): boolean {
  if (row.status !== "published" && row.status !== "scheduled") return false;
  return row.published_at !== null && Date.parse(row.published_at) <= Date.now();
}

/**
 * Personas que el módulo C puede mostrar. Los menores nunca aparecen en el
 * primer equipo del sitio público en el MVP (sus fichas son de V2 con consentimiento).
 */
function isPublicAdult(person: PersonRow): boolean {
  return isVisible(person) && !person.is_minor;
}

const FIRST_TEAM_SLUG = "primer-equipo";

// ---------------------------------------------------------------------------
// Conversión de filas a tipos de dominio
// ---------------------------------------------------------------------------

function mediaAsset(row: MediaRow | undefined): MediaAsset | null {
  if (!row) return null;
  const base = process.env.MEDIA_BASE_URL?.replace(/\/$/, "");
  return {
    id: row.id,
    url: base ? `${base}/${row.filename}` : null,
    alt: row.alt ?? "",
    credit: row.credit,
    width: row.width,
    height: row.height,
  };
}

function index<T extends { id: string }>(rows: T[]): Map<string, T> {
  return new Map(rows.map((r) => [r.id, r]));
}

function personSummary(t: Tables, p: PersonRow): PersonSummary {
  const media = index(t.media);
  return {
    slug: p.slug,
    fullName: `${p.first_name} ${p.last_name}`,
    knownAs: p.known_as,
    photo: p.photo_id ? mediaAsset(media.get(p.photo_id)) : null,
  };
}

function club(row: ClubRow): Club {
  return { id: row.id, name: row.name, shortName: row.short_name ?? row.name, slug: row.slug, isOwnClub: row.is_own_club };
}

function matchSummary(t: Tables, m: MatchRow): MatchSummary | null {
  const clubs = index(t.clubs);
  const home = clubs.get(m.home_club_id);
  const away = clubs.get(m.away_club_id);
  const season = t.seasons.find((s) => s.id === m.season_id);
  if (!home || !away || !season) return null;
  return {
    slug: m.slug,
    seasonName: season.name,
    homeClub: club(home),
    awayClub: club(away),
    kickoffAt: m.kickoff_at,
    venue: m.venue,
    matchday: m.matchday,
    status: m.match_status,
    homeScore: m.home_score,
    awayScore: m.away_score,
  };
}

export function postHref(slug: string, publishedAt: string): string {
  const { year, month } = yearMonth(publishedAt);
  return `/noticias/${year}/${month}/${slug}`;
}

function postSummary(t: Tables, p: PostRow): PostSummary | null {
  const category = t.categories.find((c) => c.id === p.category_id);
  if (!category || !p.published_at) return null;
  const media = index(t.media);
  return {
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: { name: category.name, slug: category.slug, color: category.color },
    image: p.featured_image_id ? mediaAsset(media.get(p.featured_image_id)) : null,
    publishedAt: p.published_at,
    href: postHref(p.slug, p.published_at),
  };
}

function byNewest(a: { published_at: string | null }, b: { published_at: string | null }): number {
  return Date.parse(b.published_at ?? "0") - Date.parse(a.published_at ?? "0");
}

// ---------------------------------------------------------------------------
// Sitio
// ---------------------------------------------------------------------------

export async function getSiteSettings() {
  return (await loadTables()).site_settings;
}

export async function getNavigation() {
  return (await loadTables()).navigation;
}

// ---------------------------------------------------------------------------
// E. Noticias
// ---------------------------------------------------------------------------

export async function getCategories(): Promise<Category[]> {
  const t = await loadTables();
  return [...t.categories]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((c) => ({ name: c.name, slug: c.slug, color: c.color }));
}

export async function listPosts(opts: { categorySlug?: string; limit?: number; excludeSlug?: string } = {}): Promise<PostSummary[]> {
  const t = await loadTables();
  const category = opts.categorySlug ? t.categories.find((c) => c.slug === opts.categorySlug) : undefined;
  if (opts.categorySlug && !category) return [];

  return t.posts
    .filter(isVisible)
    .filter((p) => !category || p.category_id === category.id)
    .filter((p) => p.slug !== opts.excludeSlug)
    .sort(byNewest)
    .slice(0, opts.limit ?? Infinity)
    .map((p) => postSummary(t, p))
    .filter((p): p is PostSummary => p !== null);
}

/** Busca la noticia y comprueba que año y mes de la URL coinciden con su fecha. */
export async function getPost(year: string, month: string, slug: string): Promise<Post | null> {
  const t = await loadTables();
  const row = t.posts.find((p) => p.slug === slug);
  if (!row || !isVisible(row)) return null;

  const summary = postSummary(t, row);
  if (!summary || summary.href !== `/noticias/${year}/${month}/${slug}`) return null;

  const people = index(t.people);
  const tags = index(t.tags);
  const match = row.related_match_id ? t.matches.find((m) => m.id === row.related_match_id) : undefined;

  return {
    ...summary,
    body: row.body,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    tags: t.post_tags
      .filter((pt) => pt.post_id === row.id)
      .map((pt) => tags.get(pt.tag_id))
      .filter((tag) => tag !== undefined)
      .map((tag) => ({ name: tag.name, slug: tag.slug })),
    people: t.post_people
      .filter((pp) => pp.post_id === row.id)
      .map((pp) => people.get(pp.person_id))
      .filter((p): p is PersonRow => p !== undefined && isPublicAdult(p) && isFirstTeamMember(t, p.id))
      .map((p) => personSummary(t, p)),
    relatedMatch: match && isVisible(match) ? matchSummary(t, match) : null,
  };
}

/** Noticias que etiquetan a una persona (para su ficha). */
export async function listPostsForPerson(personSlug: string, limit = 6): Promise<PostSummary[]> {
  const t = await loadTables();
  const person = t.people.find((p) => p.slug === personSlug);
  if (!person) return [];
  const postIds = new Set(t.post_people.filter((pp) => pp.person_id === person.id).map((pp) => pp.post_id));
  return t.posts
    .filter((p) => postIds.has(p.id) && isVisible(p))
    .sort(byNewest)
    .slice(0, limit)
    .map((p) => postSummary(t, p))
    .filter((p): p is PostSummary => p !== null);
}

export async function allPostParams(): Promise<Array<{ year: string; month: string; slug: string }>> {
  const posts = await listPosts();
  return posts.map((p) => {
    const [, , year = "", month = "", slug = ""] = p.href.split("/");
    return { year, month, slug };
  });
}

// ---------------------------------------------------------------------------
// C. Primer equipo
// ---------------------------------------------------------------------------

export async function getSeasons(): Promise<Season[]> {
  const t = await loadTables();
  return [...t.seasons]
    .sort((a, b) => b.name.localeCompare(a.name))
    .map((s) => ({ id: s.id, name: s.name, isCurrent: s.is_current }));
}

export async function getCurrentSeason(): Promise<Season | null> {
  return (await getSeasons()).find((s) => s.isCurrent) ?? null;
}

function firstTeamId(t: Tables): string | undefined {
  return t.teams.find((team) => team.slug === FIRST_TEAM_SLUG)?.id;
}

function isFirstTeamMember(t: Tables, personId: string): boolean {
  const teamId = firstTeamId(t);
  return t.squad_memberships.some((m) => m.person_id === personId && m.team_id === teamId);
}

async function membersOf(seasonName: string | undefined, roles: readonly SquadRole[]): Promise<{ season: Season | null; members: SquadMember[] }> {
  const t = await loadTables();
  const seasons = await getSeasons();
  const season = seasonName ? seasons.find((s) => s.name === seasonName) : seasons.find((s) => s.isCurrent);
  const teamId = firstTeamId(t);
  if (!season || !teamId) return { season: season ?? null, members: [] };

  const people = index(t.people);
  const members = t.squad_memberships
    .filter((m) => m.season_id === season.id && m.team_id === teamId && roles.includes(m.role))
    .map((m) => ({ m, p: people.get(m.person_id) }))
    .filter((x): x is { m: (typeof x)["m"]; p: PersonRow } => x.p !== undefined && isPublicAdult(x.p))
    .map(({ m, p }) => ({ ...personSummary(t, p), role: m.role, position: m.position, shirtNumber: m.shirt_number }))
    .sort((a, b) => {
      const byPosition = POSITION_ORDER.indexOf(a.position ?? "forward") - POSITION_ORDER.indexOf(b.position ?? "forward");
      const byRole = roles.indexOf(a.role) - roles.indexOf(b.role);
      return byRole || byPosition || (a.shirtNumber ?? 99) - (b.shirtNumber ?? 99);
    });

  return { season, members };
}

export function getSquad(seasonName?: string) {
  return membersOf(seasonName, ["player"]);
}

export function getStaff(kind: "technical" | "medical", seasonName?: string) {
  return membersOf(seasonName, kind === "technical" ? TECHNICAL_STAFF_ROLES : MEDICAL_STAFF_ROLES);
}

/** Ficha pública de un integrante del primer equipo (jugador o staff). */
export async function getPersonProfile(slug: string): Promise<PersonProfile | null> {
  const t = await loadTables();
  const person = t.people.find((p) => p.slug === slug);
  if (!person || !isPublicAdult(person) || !isFirstTeamMember(t, person.id)) return null;

  const teamId = firstTeamId(t);
  const current = t.seasons.find((s) => s.is_current);
  const membership = t.squad_memberships.find((m) => m.person_id === person.id && m.team_id === teamId && m.season_id === current?.id);
  const team = t.teams.find((tm) => tm.id === teamId);

  return {
    ...personSummary(t, person),
    firstName: person.first_name,
    lastName: person.last_name,
    birthDate: person.is_minor ? null : person.birth_date,
    nationality: person.nationality,
    birthplace: person.birthplace,
    heightCm: person.height_cm,
    biography: person.biography,
    membership: membership
      ? { role: membership.role, position: membership.position, shirtNumber: membership.shirt_number, teamName: team?.name ?? "Primer equipo" }
      : null,
  };
}

export async function getSeasonStats(seasonName?: string): Promise<{ season: Season | null; rows: PlayerSeasonStats[] }> {
  const t = await loadTables();
  const { season, members } = await getSquad(seasonName);
  if (!season) return { season: null, rows: [] };
  const teamId = firstTeamId(t);
  const bySlug = new Map(members.map((m) => [m.slug, m]));
  const people = index(t.people);

  const rows = t.player_season_stats
    .filter((s) => s.season_id === season.id && s.team_id === teamId)
    .map((s) => ({ s, p: people.get(s.person_id) }))
    .filter((x): x is { s: (typeof x)["s"]; p: PersonRow } => x.p !== undefined && bySlug.has(x.p.slug))
    .map(({ s, p }) => {
      const member = bySlug.get(p.slug)!;
      return {
        person: personSummary(t, p),
        shirtNumber: member.shirtNumber,
        position: member.position,
        appearances: s.appearances,
        starts: s.starts,
        minutes: s.minutes,
        goals: s.goals,
        assists: s.assists,
        yellowCards: s.yellow_cards,
        redCards: s.red_cards,
      };
    });
  return { season, rows };
}

export async function getPlayerStats(slug: string): Promise<PlayerSeasonStats | null> {
  const { rows } = await getSeasonStats();
  return rows.find((r) => r.person.slug === slug) ?? null;
}

/** Partidos de la temporada vigente en que la persona estuvo en la alineación. */
export async function getPlayerMatches(slug: string): Promise<Array<{ match: MatchSummary; isStarter: boolean }>> {
  const t = await loadTables();
  const person = t.people.find((p) => p.slug === slug);
  if (!person) return [];
  const matches = index(t.matches);
  return t.lineups
    .filter((l) => l.person_id === person.id)
    .map((l) => ({ row: matches.get(l.match_id), isStarter: l.is_starter }))
    .filter((x): x is { row: MatchRow; isStarter: boolean } => x.row !== undefined && isVisible(x.row))
    .sort((a, b) => Date.parse(b.row.kickoff_at ?? "0") - Date.parse(a.row.kickoff_at ?? "0"))
    .map(({ row, isStarter }) => ({ match: matchSummary(t, row), isStarter }))
    .filter((x): x is { match: MatchSummary; isStarter: boolean } => x.match !== null);
}

export async function allFirstTeamSlugs(kind: "players" | "staff"): Promise<string[]> {
  const t = await loadTables();
  const teamId = firstTeamId(t);
  const ids = new Set(
    t.squad_memberships
      .filter((m) => m.team_id === teamId && (kind === "players" ? m.role === "player" : m.role !== "player"))
      .map((m) => m.person_id),
  );
  return t.people.filter((p) => ids.has(p.id) && isPublicAdult(p)).map((p) => p.slug);
}
