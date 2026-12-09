import "server-only";

import {
  MEDICAL_STAFF_ROLES,
  POSITION_ORDER,
  SPONSOR_TIER_ORDER,
  TECHNICAL_STAFF_ROLES,
  type AcademyCategory,
  type BoardMember,
  type Category,
  type Gallery,
  type GallerySummary,
  type Page,
  type PageBlock,
  type PressKit,
  type Product,
  type Sponsor,
  type TimelineEvent,
  type Video,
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
import type { ClubRow, GalleryRow, MatchRow, MediaRow, PersonRow, PhaseRow, PostRow, Tables, VideoRow } from "./tables";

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

// ---------------------------------------------------------------------------
// Entrega 4: B. Club, F. Multimedia, G. Cantera, H. Afición, I. Patrocinadores
// ---------------------------------------------------------------------------

/** Contenido sin fecha de publicación (línea de tiempo, cantera, productos): solo «publicado». */
function isPublished(row: { status: string }): boolean {
  return row.status === "published";
}

function isValidBlock(b: unknown): b is PageBlock {
  if (!b || typeof b !== "object") return false;
  const block = b as Record<string, unknown>;
  switch (block.type) {
    case "text":
    case "heading":
      return typeof block.text === "string";
    case "list":
      return Array.isArray(block.items) && block.items.every((i) => typeof i === "string");
    case "map":
      return typeof block.lat === "number" && typeof block.lng === "number";
    case "prices":
      return Array.isArray(block.items);
    default:
      return false;
  }
}

/**
 * Página editable de cms.pages (p. ej. "club/identidad"). Los bloques que el
 * sitio no sabe pintar se descartan en vez de romper la página.
 */
export async function getPage(slug: string): Promise<Page | null> {
  const t = await loadTables();
  const row = t.pages.find((p) => p.slug === slug);
  if (!row || !isVisible(row)) return null;
  return {
    slug: row.slug,
    title: row.title,
    blocks: (Array.isArray(row.blocks) ? row.blocks : []).filter(isValidBlock),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
  };
}

/** Línea de tiempo del club, de la fundación a hoy. */
export async function getTimeline(): Promise<TimelineEvent[]> {
  const t = await loadTables();
  const media = index(t.media);
  return t.timeline_events
    .filter(isPublished)
    .sort((a, b) => a.event_date.localeCompare(b.event_date))
    .map((e) => ({
      date: e.event_date,
      title: e.title,
      description: e.description,
      kind: e.kind,
      image: e.image_id ? mediaAsset(media.get(e.image_id)) : null,
    }));
}

/** Directiva con mandato vigente. Solo personas publicadas (vista people_public). */
export async function getBoard(): Promise<BoardMember[]> {
  const t = await loadTables();
  const people = index(t.people);
  const today = new Date().toISOString().slice(0, 10);
  return t.board_members
    .filter((b) => b.ends_on === null || b.ends_on >= today)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((b) => ({ b, p: people.get(b.person_id) }))
    .filter((x): x is { b: (typeof x)["b"]; p: PersonRow } => x.p !== undefined && isPublicAdult(x.p))
    .map(({ b, p }) => ({ ...personSummary(t, p), position: b.position, since: b.starts_on }));
}

function gallerySummary(t: Tables, g: GalleryRow): GallerySummary {
  return {
    slug: g.slug,
    title: g.title,
    date: g.event_date,
    cover: g.cover_id ? mediaAsset(t.media.find((m) => m.id === g.cover_id)) : null,
    photoCount: t.gallery_items.filter((i) => i.gallery_id === g.id).length,
    href: `/multimedia/galerias/${g.slug}`,
  };
}

export async function listGalleries(limit?: number): Promise<GallerySummary[]> {
  const t = await loadTables();
  return t.galleries
    .filter(isVisible)
    .sort((a, b) => (b.event_date ?? "").localeCompare(a.event_date ?? "") || byNewest(a, b))
    .slice(0, limit)
    .map((g) => gallerySummary(t, g));
}

function relatedMatch(t: Tables, matchId: string | null): MatchSummary | null {
  const row = matchId ? t.matches.find((m) => m.id === matchId) : undefined;
  return row && isVisible(row) ? matchSummary(t, row) : null;
}

export async function getGallery(slug: string): Promise<Gallery | null> {
  const t = await loadTables();
  const row = t.galleries.find((g) => g.slug === slug);
  if (!row || !isVisible(row)) return null;
  const media = index(t.media);
  const photos = t.gallery_items
    .filter((i) => i.gallery_id === row.id)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((i) => ({ image: mediaAsset(media.get(i.media_id)), caption: i.caption }))
    .filter((p): p is { image: MediaAsset; caption: string | null } => p.image !== null);
  return { ...gallerySummary(t, row), photos, relatedMatch: relatedMatch(t, row.related_match_id) };
}

export async function allGallerySlugs(): Promise<string[]> {
  return (await listGalleries()).map((g) => g.slug);
}

function video(t: Tables, v: VideoRow): Video | null {
  if (!v.published_at || !/^[\w-]{6,20}$/.test(v.youtube_id)) return null;
  return {
    slug: v.slug,
    title: v.title,
    youtubeId: v.youtube_id,
    kind: v.kind,
    description: v.description,
    publishedAt: v.published_at,
    relatedMatch: relatedMatch(t, v.related_match_id),
  };
}

export async function listVideos(limit?: number): Promise<Video[]> {
  const t = await loadTables();
  return t.videos
    .filter(isVisible)
    .sort(byNewest)
    .map((v) => video(t, v))
    .filter((v): v is Video => v !== null)
    .slice(0, limit);
}

/** Galería y videos de un partido (requisitos: «cada partido enlaza a su galería y a su video»). */
export async function getMatchMedia(seasonName: string, slug: string): Promise<{ gallery: GallerySummary | null; videos: Video[] }> {
  const t = await loadTables();
  const season = seasonByName(t, seasonName);
  const match = season ? t.matches.find((m) => m.season_id === season.id && m.slug === slug) : undefined;
  if (!match) return { gallery: null, videos: [] };
  const gallery = t.galleries.find((g) => g.related_match_id === match.id && isVisible(g));
  return {
    gallery: gallery ? gallerySummary(t, gallery) : null,
    videos: t.videos
      .filter((v) => v.related_match_id === match.id && isVisible(v))
      .sort(byNewest)
      .map((v) => video(t, v))
      .filter((v): v is Video => v !== null),
  };
}

/**
 * Categorías de la cantera. Muestra entrenadores (adultos publicados), nunca
 * jugadores: los datos de menores solo se publican con autorización (V2).
 */
export async function getAcademyCategories(): Promise<AcademyCategory[]> {
  const t = await loadTables();
  const season = t.seasons.find((s) => s.is_current);
  const people = index(t.people);
  return t.academy_categories
    .filter(isPublished)
    .sort((a, b) => (b.max_age ?? 0) - (a.max_age ?? 0))
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      minAge: c.min_age,
      maxAge: c.max_age,
      schedule: Array.isArray(c.schedule) ? c.schedule : [],
      enrollment: c.enrollment_info,
      contactEmail: c.contact_email,
      contactPhone: c.contact_phone,
      coaches: t.squad_memberships
        .filter((m) => m.team_id === c.team_id && m.season_id === season?.id && m.role !== "player")
        .map((m) => ({ m, p: people.get(m.person_id) }))
        .filter((x): x is { m: (typeof x)["m"]; p: PersonRow } => x.p !== undefined && isPublicAdult(x.p))
        .sort((a, b) => TECHNICAL_STAFF_ROLES.indexOf(a.m.role) - TECHNICAL_STAFF_ROLES.indexOf(b.m.role))
        .map(({ m, p }) => ({ ...personSummary(t, p), role: m.role, position: null, shirtNumber: null })),
    }));
}

export async function getAcademyCategory(slug: string): Promise<AcademyCategory | null> {
  return (await getAcademyCategories()).find((c) => c.slug === slug) ?? null;
}

export async function getProducts(): Promise<Product[]> {
  const t = await loadTables();
  const media = index(t.media);
  return t.products
    .filter(isPublished)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      description: p.description,
      image: p.image_id ? mediaAsset(media.get(p.image_id)) : null,
      referencePrice: p.reference_price === null ? null : Number(p.reference_price),
      whereToBuy: p.where_to_buy,
    }));
}

/** Patrocinadores activos, por nivel y orden. */
export async function getSponsors(): Promise<Sponsor[]> {
  const t = await loadTables();
  const media = index(t.media);
  const logo = (id: string | null) => (id ? mediaAsset(media.get(id)) : null);
  return t.sponsors
    .filter((s) => s.is_active)
    .sort((a, b) => SPONSOR_TIER_ORDER.indexOf(a.tier) - SPONSOR_TIER_ORDER.indexOf(b.tier) || a.sort_order - b.sort_order)
    .map((s) => ({ name: s.name, tier: s.tier, logoMono: logo(s.logo_mono_id), logoColor: logo(s.logo_color_id), websiteUrl: s.website_url }));
}

// ---------------------------------------------------------------------------
// Entrega 5: sala de prensa
// ---------------------------------------------------------------------------

/** Kits de prensa publicados con sus archivos descargables (escudo, fotos, ficha). */
export async function getPressKits(): Promise<PressKit[]> {
  const t = await loadTables();
  const media = index(t.media);
  const base = process.env.MEDIA_BASE_URL?.replace(/\/$/, "");
  return t.press_kits
    .filter(isPublished)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((k) => ({
      title: k.title,
      description: k.description,
      files: t.press_kit_files
        .filter((f) => f.press_kit_id === k.id)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((f) => media.get(f.media_id))
        .filter((m): m is MediaRow => m !== undefined)
        .map((m) => ({
          filename: m.filename,
          url: base ? `${base}/${m.filename}` : null,
          mimeType: m.mime_type,
          sizeBytes: m.filesize ?? null,
          description: m.alt ?? m.filename,
        })),
    }));
}

/** Slugs de las páginas editables visibles (para el sitemap). */
export async function allPageSlugs(): Promise<string[]> {
  return (await loadTables()).pages.filter(isVisible).map((p) => p.slug);
}
