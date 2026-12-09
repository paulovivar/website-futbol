/**
 * Tipos y reglas del núcleo (plan.md §4). Los comparten el sitio público, el
 * futuro CMS (Payload) y el servicio transaccional de V3.
 */

export type ContentStatus = "draft" | "scheduled" | "published" | "archived";

export type PlayerPosition = "goalkeeper" | "defender" | "midfielder" | "forward";

export type SquadRole =
  | "player"
  | "head_coach"
  | "assistant_coach"
  | "goalkeeper_coach"
  | "physical_trainer"
  | "doctor"
  | "physio"
  | "kit_manager"
  | "other";

export type MatchStatus = "scheduled" | "live" | "finished" | "postponed" | "cancelled";

export interface MediaAsset {
  id: string;
  /** null mientras no exista almacenamiento de medios configurado. */
  url: string | null;
  alt: string;
  credit: string | null;
  width: number | null;
  height: number | null;
}

export interface Season {
  id: string;
  name: string;
  isCurrent: boolean;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  isOwnClub: boolean;
  crest: MediaAsset | null;
}

export interface PersonSummary {
  slug: string;
  fullName: string;
  knownAs: string | null;
  photo: MediaAsset | null;
}

export interface SquadMember extends PersonSummary {
  role: SquadRole;
  position: PlayerPosition | null;
  shirtNumber: number | null;
}

export interface PersonProfile extends PersonSummary {
  firstName: string;
  lastName: string;
  /** Siempre null para menores de edad (LOPDP). */
  birthDate: string | null;
  nationality: string | null;
  birthplace: string | null;
  heightCm: number | null;
  biography: RichText | null;
  /** Vínculo en la temporada vigente, si lo tiene. */
  membership: { role: SquadRole; position: PlayerPosition | null; shirtNumber: number | null; teamName: string } | null;
}

export interface PlayerSeasonStats {
  person: PersonSummary;
  shirtNumber: number | null;
  position: PlayerPosition | null;
  appearances: number;
  starts: number;
  minutes: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
}

export interface MatchSummary {
  slug: string;
  seasonName: string;
  /** Ruta pública: /partidos/[temporada]/[slug] */
  href: string;
  homeClub: Club;
  awayClub: Club;
  /** null = fecha y hora por confirmar. */
  kickoffAt: string | null;
  venue: string | null;
  matchday: string | null;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
  competition: { name: string; slug: string } | null;
  phaseName: string | null;
  ticketsUrl: string | null;
}

export type MatchEventType =
  | "goal"
  | "penalty_goal"
  | "own_goal"
  | "yellow_card"
  | "second_yellow"
  | "red_card"
  | "sub_in"
  | "sub_out";

export interface MatchEvent {
  minute: number;
  addedTime: number | null;
  type: MatchEventType;
  side: "home" | "away";
  /** Nombre a mostrar; los menores aparecen sin nombre (LOPDP). */
  playerName: string;
  /** Solo si la persona tiene ficha pública en el módulo C. */
  personSlug: string | null;
  note: string | null;
}

export interface LineupEntry {
  playerName: string;
  personSlug: string | null;
  shirtNumber: number | null;
  position: PlayerPosition | null;
  isCaptain: boolean;
}

export interface MatchDetail extends MatchSummary {
  preview: RichText | null;
  report: RichText | null;
  events: MatchEvent[];
  /** Alineación del equipo propio; vacía si aún no se publica. */
  lineup: { starters: LineupEntry[]; bench: LineupEntry[] };
}

export interface CompetitionPhase {
  id: string;
  name: string;
  format: string | null;
  seasonName: string;
}

export interface Competition {
  name: string;
  slug: string;
  category: string | null;
  regulations: RichText | null;
  phases: CompetitionPhase[];
}

export interface StandingRow {
  position: number;
  club: Club;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface StandingsTable {
  competition: { name: string; slug: string };
  phase: CompetitionPhase;
  rows: StandingRow[];
  /** Última actualización manual de la tabla. */
  updatedAt: string | null;
}

export type MatchOutcome = "win" | "draw" | "loss";

/** Resultado desde el punto de vista del club propio; null si no ha terminado. */
export function matchOutcome(match: Pick<MatchSummary, "status" | "homeClub" | "homeScore" | "awayScore">): MatchOutcome | null {
  if (match.status !== "finished" || match.homeScore === null || match.awayScore === null) return null;
  if (match.homeScore === match.awayScore) return "draw";
  const homeWon = match.homeScore > match.awayScore;
  return homeWon === match.homeClub.isOwnClub ? "win" : "loss";
}

export const OUTCOME_LABEL: Record<MatchOutcome, string> = { win: "Victoria", draw: "Empate", loss: "Derrota" };

export const MATCH_STATUS_LABEL: Record<MatchStatus, string> = {
  scheduled: "Programado",
  live: "En juego",
  finished: "Finalizado",
  postponed: "Aplazado",
  cancelled: "Suspendido",
};

export const EVENT_LABEL: Record<MatchEventType, string> = {
  goal: "Gol",
  penalty_goal: "Gol de penal",
  own_goal: "Autogol",
  yellow_card: "Tarjeta amarilla",
  second_yellow: "Doble amarilla",
  red_card: "Tarjeta roja",
  sub_in: "Entra",
  sub_out: "Sale",
};

export const GOAL_EVENTS: readonly MatchEventType[] = ["goal", "penalty_goal", "own_goal"];

export interface Category {
  name: string;
  slug: string;
  color: string | null;
}

export interface Tag {
  name: string;
  slug: string;
}

/** Texto enriquecido simplificado hasta que Payload defina su formato (Lexical). */
export interface RichText {
  root: { children: Array<{ type: string; text?: string }> };
}

export interface PostSummary {
  slug: string;
  title: string;
  excerpt: string | null;
  category: Category;
  image: MediaAsset | null;
  publishedAt: string;
  /** Ruta pública: /noticias/[año]/[mes]/[slug] */
  href: string;
}

export interface Post extends PostSummary {
  body: RichText;
  tags: Tag[];
  people: PersonSummary[];
  relatedMatch: MatchSummary | null;
  seoTitle: string | null;
  seoDescription: string | null;
}

// ---------------------------------------------------------------------------
// Entrega 4: B. Club, F. Multimedia, G. Cantera, H. Afición, I. Patrocinadores
// ---------------------------------------------------------------------------

/** Bloques de las páginas editables (cms.pages.blocks). */
export type PageBlock =
  | { type: "text"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "map"; lat: number; lng: number; label: string }
  | { type: "prices"; items: Array<{ localidad: string; precio: number }> };

export interface Page {
  slug: string;
  title: string;
  blocks: PageBlock[];
  seoTitle: string | null;
  seoDescription: string | null;
}

export type TimelineKind = "foundation" | "promotion" | "relegation" | "title" | "milestone" | "figure";

export interface TimelineEvent {
  date: string;
  title: string;
  description: RichText | null;
  kind: TimelineKind;
  image: MediaAsset | null;
}

export interface BoardMember extends PersonSummary {
  position: string;
  since: string | null;
}

export interface GallerySummary {
  slug: string;
  title: string;
  date: string | null;
  cover: MediaAsset | null;
  photoCount: number;
  href: string;
}

export interface Gallery extends GallerySummary {
  photos: Array<{ image: MediaAsset; caption: string | null }>;
  relatedMatch: MatchSummary | null;
}

export type VideoKind = "highlights" | "interview" | "press_conference" | "institutional" | "other";

export interface Video {
  slug: string;
  title: string;
  youtubeId: string;
  kind: VideoKind;
  description: string | null;
  publishedAt: string;
  relatedMatch: MatchSummary | null;
}

export interface AcademyCategory {
  slug: string;
  name: string;
  minAge: number | null;
  maxAge: number | null;
  schedule: Array<{ dia: string; hora: string; lugar: string }>;
  enrollment: RichText | null;
  contactEmail: string | null;
  contactPhone: string | null;
  /** Solo adultos: los juveniles no se publican en el MVP (LOPDP). */
  coaches: SquadMember[];
}

export interface Product {
  slug: string;
  name: string;
  description: string | null;
  image: MediaAsset | null;
  referencePrice: number | null;
  whereToBuy: string | null;
}

export type SponsorTier = "principal" | "oficial" | "colaborador";

export interface Sponsor {
  name: string;
  tier: SponsorTier;
  logoMono: MediaAsset | null;
  logoColor: MediaAsset | null;
  websiteUrl: string | null;
}

// Entrega 5 ------------------------------------------------------------------

export interface PressKitFile {
  /** Nombre del archivo tal como se descarga. */
  filename: string;
  /** null mientras no exista almacenamiento de medios configurado. */
  url: string | null;
  mimeType: string;
  sizeBytes: number | null;
  description: string;
}

export interface PressKit {
  title: string;
  description: string | null;
  files: PressKitFile[];
}

export const SPONSOR_TIER_ORDER: readonly SponsorTier[] = ["principal", "oficial", "colaborador"];

export const SPONSOR_TIER_LABEL: Record<SponsorTier, string> = {
  principal: "Patrocinador principal",
  oficial: "Patrocinadores oficiales",
  colaborador: "Colaboradores",
};

export const VIDEO_KIND_LABEL: Record<VideoKind, string> = {
  highlights: "Resúmenes",
  interview: "Entrevistas",
  press_conference: "Ruedas de prensa",
  institutional: "Institucional",
  other: "Otros",
};

export const TIMELINE_KIND_LABEL: Record<TimelineKind, string> = {
  foundation: "Fundación",
  promotion: "Ascenso",
  relegation: "Descenso",
  title: "Título",
  milestone: "Hito",
  figure: "Figura",
};

// ---------------------------------------------------------------------------
// Etiquetas en español y orden de presentación
// ---------------------------------------------------------------------------

export const POSITION_ORDER: readonly PlayerPosition[] = ["goalkeeper", "defender", "midfielder", "forward"];

export const POSITION_LABEL: Record<PlayerPosition, { singular: string; plural: string }> = {
  goalkeeper: { singular: "Arquero", plural: "Arqueros" },
  defender: { singular: "Defensa", plural: "Defensas" },
  midfielder: { singular: "Mediocampista", plural: "Mediocampistas" },
  forward: { singular: "Delantero", plural: "Delanteros" },
};

export const ROLE_LABEL: Record<SquadRole, string> = {
  player: "Jugador",
  head_coach: "Director técnico",
  assistant_coach: "Asistente técnico",
  goalkeeper_coach: "Preparador de arqueros",
  physical_trainer: "Preparador físico",
  doctor: "Médico",
  physio: "Fisioterapeuta",
  kit_manager: "Utilero",
  other: "Cuerpo técnico",
};

export const TECHNICAL_STAFF_ROLES: readonly SquadRole[] = [
  "head_coach",
  "assistant_coach",
  "goalkeeper_coach",
  "physical_trainer",
  "kit_manager",
  "other",
];

export const MEDICAL_STAFF_ROLES: readonly SquadRole[] = ["doctor", "physio"];
