import "server-only";

import {
  MEDICAL_STAFF_ROLES,
  POSITION_ORDER,
  TECHNICAL_STAFF_ROLES,
  type Category,
  type Club,
  type Competition,
  type CompetitionPhase,
  type LineupEntry,
  type MatchDetail,
  type MatchEvent,
  type MatchSummary,
  type StandingsTable,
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
import { isLive } from "../site";
import { loadTables } from "./load";
import type { ClubRow, MatchRow, MediaRow, PersonRow, PhaseRow, PostRow, Tables } from "./tables";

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

function club(t: Tables, row: ClubRow): Club {
  const crest = row.crest_id ? mediaAsset(t.media.find((m) => m.id === row.crest_id)) : null;
  return { id: row.id, name: row.name, shortName: row.short_name ?? row.name, slug: row.slug, isOwnClub: row.is_own_club, crest };
}

export function matchHref(seasonName: string, slug: string): string {
  return `/partidos/${seasonName}/${slug}`;
}

function matchSummary(t: Tables, m: MatchRow): MatchSummary | null {
  const clubs = index(t.clubs);
  const home = clubs.get(m.home_club_id);
  const away = clubs.get(m.away_club_id);
  const season = t.seasons.find((s) => s.id === m.season_id);
  if (!home || !away || !season) return null;
  const phase = t.phases.find((p) => p.id === m.phase_id);
  const competition = phase ? t.competitions.find((c) => c.id === phase.competition_id) : undefined;
  return {
    slug: m.slug,
    seasonName: season.name,
    href: matchHref(season.name, m.slug),
    homeClub: club(t, home),
    awayClub: club(t, away),
    kickoffAt: m.kickoff_at,
    venue: m.venue,
    matchday: m.matchday,
    status: m.match_status,
    homeScore: m.home_score,
    awayScore: m.away_score,
    competition: competition ? { name: competition.name, slug: competition.slug } : null,
    phaseName: phase?.name ?? null,
    ticketsUrl: m.tickets_url,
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
// A. Portada
// ---------------------------------------------------------------------------

/**
 * Noticia destacada y accesos rápidos de la portada.
 * La destacada es la fijada por el club (cms.home) si está visible; si no,
 * la más reciente. Los accesos a secciones aún no publicadas se omiten.
 */
export async function getHome(): Promise<{ featured: PostSummary | null; quickLinks: Array<{ href: string; label: string }> }> {
  const t = await loadTables();
  const pinned = t.home?.pinned_post_id ? t.posts.find((p) => p.id === t.home.pinned_post_id) : undefined;
  const featured = pinned && isVisible(pinned) ? postSummary(t, pinned) : ((await listPosts({ limit: 1 }))[0] ?? null);
  const quickLinks = (t.home?.quick_links ?? []).filter((l) => typeof l?.href === "string" && typeof l?.label === "string" && isLive(l.href));
  return { featured, quickLinks };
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

// ---------------------------------------------------------------------------
// D. Competencias y partidos
// ---------------------------------------------------------------------------

/** Nombre genérico cuando la persona no tiene ficha pública (p. ej. menores, LOPDP). */
const UNNAMED_PLAYER = "Jugador del club";

function seasonByName(t: Tables, seasonName?: string) {
  return seasonName ? t.seasons.find((s) => s.name === seasonName) : t.seasons.find((s) => s.is_current);
}

function kickoffTime(m: MatchRow): number {
  // Sin fecha confirmada: al final del calendario.
  return m.kickoff_at ? Date.parse(m.kickoff_at) : Number.MAX_SAFE_INTEGER;
}

/**
 * Nombre y enlace de una persona en un partido. Solo se nombra y enlaza a
 * quien tiene ficha pública en el módulo C; a un menor no se le nombra.
 */
function matchPerson(t: Tables, personId: string | null, fallbackName: string | null): { playerName: string; personSlug: string | null } {
  const person = personId ? t.people.find((p) => p.id === personId) : undefined;
  if (person && isPublicAdult(person)) {
    return {
      playerName: `${person.first_name} ${person.last_name}`,
      personSlug: isFirstTeamMember(t, person.id) ? person.slug : null,
    };
  }
  if (person) return { playerName: UNNAMED_PLAYER, personSlug: null };
  return { playerName: fallbackName ?? UNNAMED_PLAYER, personSlug: null };
}

type MatchFilter = { kind: "upcoming" | "results"; seasonName?: string; competitionSlug?: string; limit?: number };

export async function listMatches(opts: MatchFilter): Promise<MatchSummary[]> {
  const t = await loadTables();
  const season = seasonByName(t, opts.seasonName);
  if (!season) return [];
  const competition = opts.competitionSlug ? t.competitions.find((c) => c.slug === opts.competitionSlug) : undefined;
  if (opts.competitionSlug && !competition) return [];
  const phaseIds = competition ? new Set(t.phases.filter((p) => p.competition_id === competition.id).map((p) => p.id)) : null;

  const finished = opts.kind === "results";
  return t.matches
    .filter(isVisible)
    .filter((m) => m.season_id === season.id && (m.match_status === "finished") === finished)
    .filter((m) => !phaseIds || phaseIds.has(m.phase_id))
    .sort((a, b) => (finished ? kickoffTime(b) - kickoffTime(a) : kickoffTime(a) - kickoffTime(b)))
    .slice(0, opts.limit ?? Infinity)
    .map((m) => matchSummary(t, m))
    .filter((m): m is MatchSummary => m !== null);
}

/**
 * Próximo partido: en juego, o el primero programado con fecha confirmada.
 * Es la misma fuente para Inicio, Partidos y Entradas (requisitos §Navegación).
 */
export async function getNextMatch(): Promise<MatchSummary | null> {
  const upcoming = await listMatches({ kind: "upcoming" });
  return upcoming.find((m) => m.status === "live") ?? upcoming.find((m) => m.status === "scheduled" && m.kickoffAt !== null) ?? null;
}

export async function getLastResult(): Promise<MatchSummary | null> {
  return (await listMatches({ kind: "results", limit: 1 }))[0] ?? null;
}

export async function getMatch(seasonName: string, slug: string): Promise<MatchDetail | null> {
  const t = await loadTables();
  const season = seasonByName(t, seasonName);
  const row = season ? t.matches.find((m) => m.season_id === season.id && m.slug === slug) : undefined;
  if (!row || !isVisible(row)) return null;
  const summary = matchSummary(t, row);
  if (!summary) return null;

  const events: MatchEvent[] = t.match_events
    .filter((e) => e.match_id === row.id)
    .sort((a, b) => a.minute - b.minute || (a.added_time ?? 0) - (b.added_time ?? 0))
    .map((e) => ({
      minute: e.minute,
      addedTime: e.added_time,
      type: e.event_type,
      side: e.club_id === row.home_club_id ? "home" : "away",
      ...matchPerson(t, e.person_id, e.player_name),
      note: e.note,
    }));

  const entries = t.lineups
    .filter((l) => l.match_id === row.id)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((l) => ({
      isStarter: l.is_starter,
      entry: {
        ...matchPerson(t, l.person_id, null),
        shirtNumber: l.shirt_number,
        position: l.position,
        isCaptain: l.is_captain,
      } satisfies LineupEntry,
    }));

  return {
    ...summary,
    preview: row.preview,
    report: row.report,
    events,
    lineup: {
      starters: entries.filter((e) => e.isStarter).map((e) => e.entry),
      bench: entries.filter((e) => !e.isStarter).map((e) => e.entry),
    },
  };
}

/** Noticias que mencionan el partido (crónica, previa, convocatoria). */
export async function listPostsForMatch(seasonName: string, slug: string): Promise<PostSummary[]> {
  const t = await loadTables();
  const season = seasonByName(t, seasonName);
  const match = season ? t.matches.find((m) => m.season_id === season.id && m.slug === slug) : undefined;
  if (!match) return [];
  return t.posts
    .filter((p) => p.related_match_id === match.id && isVisible(p))
    .sort(byNewest)
    .map((p) => postSummary(t, p))
    .filter((p): p is PostSummary => p !== null);
}

export async function allMatchParams(): Promise<Array<{ temporada: string; slug: string }>> {
  const t = await loadTables();
  return t.matches
    .filter(isVisible)
    .map((m) => matchSummary(t, m))
    .filter((m): m is MatchSummary => m !== null)
    .map((m) => ({ temporada: m.seasonName, slug: m.slug }));
}

function phase(t: Tables, p: PhaseRow): CompetitionPhase {
  return { id: p.id, name: p.name, format: p.format, seasonName: t.seasons.find((s) => s.id === p.season_id)?.name ?? "" };
}

export async function getCompetitions(): Promise<Competition[]> {
  const t = await loadTables();
  return [...t.competitions]
    .sort((a, b) => a.name.localeCompare(b.name, "es"))
    .map((c) => ({
      name: c.name,
      slug: c.slug,
      category: c.category,
      regulations: c.regulations,
      phases: t.phases
        .filter((p) => p.competition_id === c.id)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((p) => phase(t, p)),
    }));
}

export async function getCompetition(slug: string): Promise<Competition | null> {
  return (await getCompetitions()).find((c) => c.slug === slug) ?? null;
}

/** Tablas de posiciones de una temporada (cargadas a mano en el MVP), por competición y fase. */
export async function getStandings(opts: { seasonName?: string; competitionSlug?: string } = {}): Promise<StandingsTable[]> {
  const t = await loadTables();
  const season = seasonByName(t, opts.seasonName);
  if (!season) return [];
  const clubs = index(t.clubs);
  const competitions = index(t.competitions);

  return t.phases
    .filter((p) => p.season_id === season.id)
    .map((p) => ({ p, c: competitions.get(p.competition_id) }))
    .filter((x): x is { p: PhaseRow; c: NonNullable<(typeof x)["c"]> } => x.c !== undefined)
    .filter(({ c }) => !opts.competitionSlug || c.slug === opts.competitionSlug)
    .sort((a, b) => a.c.name.localeCompare(b.c.name, "es") || a.p.sort_order - b.p.sort_order)
    .map(({ p, c }) => {
      const rows = t.standings.filter((s) => s.phase_id === p.id).sort((a, b) => a.position - b.position);
      const updated = rows.map((r) => r.updated_at).filter((d): d is string => d !== null).sort().at(-1) ?? null;
      return {
        competition: { name: c.name, slug: c.slug },
        phase: phase(t, p),
        updatedAt: updated,
        rows: rows
          .map((r) => ({ r, club: clubs.get(r.club_id) }))
          .filter((x): x is { r: (typeof x)["r"]; club: ClubRow } => x.club !== undefined)
          .map(({ r, club: c2 }) => ({
            position: r.position,
            club: club(t, c2),
            played: r.played,
            won: r.won,
            drawn: r.drawn,
            lost: r.lost,
            goalsFor: r.goals_for,
            goalsAgainst: r.goals_against,
            goalDifference: r.goal_difference,
            points: r.points,
          })),
      };
    })
    .filter((table) => table.rows.length > 0);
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
