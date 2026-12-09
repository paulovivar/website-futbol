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
  homeClub: Club;
  awayClub: Club;
  kickoffAt: string | null;
  venue: string | null;
  matchday: string | null;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
}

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
