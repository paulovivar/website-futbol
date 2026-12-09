/**
 * Filas tal como salen del esquema cms de Supabase (snake_case).
 * Es la frontera entre el origen de datos y el resto del sitio: cuando llegue
 * Payload (F2), solo cambia quién llena estas tablas.
 */
import type { ContentStatus, MatchStatus, PlayerPosition, RichText, SquadRole } from "@azogues/domain";

export interface MenuItem {
  href: string;
  label: string;
}

export interface SiteSettingsRow {
  site_name: string;
  default_seo_title: string | null;
  default_seo_desc: string | null;
  social_links: Record<string, string>;
  contact: Record<string, string>;
}

export interface NavigationRow {
  main_menu: MenuItem[];
  footer_menu: MenuItem[];
  mobile_bar: MenuItem[];
}

export interface MediaRow {
  id: string;
  filename: string;
  mime_type: string;
  width: number | null;
  height: number | null;
  alt: string | null;
  credit: string | null;
}

export interface SeasonRow {
  id: string;
  name: string;
  starts_on: string;
  ends_on: string;
  is_current: boolean;
}

export interface TeamRow {
  id: string;
  name: string;
  slug: string;
  kind: "first_team" | "academy";
  sort_order: number;
}

export interface ClubRow {
  id: string;
  name: string;
  short_name: string | null;
  slug: string;
  crest_id: string | null;
  city: string | null;
  stadium: string | null;
  is_own_club: boolean;
}

export interface PersonRow {
  id: string;
  first_name: string;
  last_name: string;
  known_as: string | null;
  slug: string;
  photo_id: string | null;
  birth_date: string | null;
  nationality: string | null;
  birthplace: string | null;
  height_cm: number | null;
  biography: RichText | null;
  is_minor: boolean;
  status: ContentStatus;
  published_at: string | null;
}

export interface SquadMembershipRow {
  id: string;
  person_id: string;
  team_id: string;
  season_id: string;
  role: SquadRole;
  position: PlayerPosition | null;
  shirt_number: number | null;
}

export interface PlayerSeasonStatsRow {
  person_id: string;
  season_id: string;
  team_id: string;
  appearances: number;
  starts: number;
  minutes: number;
  goals: number;
  assists: number;
  yellow_cards: number;
  red_cards: number;
}

export interface MatchRow {
  id: string;
  slug: string;
  season_id: string;
  home_club_id: string;
  away_club_id: string;
  kickoff_at: string | null;
  venue: string | null;
  matchday: string | null;
  match_status: MatchStatus;
  home_score: number | null;
  away_score: number | null;
  status: ContentStatus;
  published_at: string | null;
}

export interface LineupRow {
  match_id: string;
  person_id: string;
  is_starter: boolean;
  shirt_number: number | null;
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  color: string | null;
  sort_order: number;
}

export interface TagRow {
  id: string;
  name: string;
  slug: string;
}

export interface PostRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: RichText;
  category_id: string;
  featured_image_id: string | null;
  related_match_id: string | null;
  seo_title: string | null;
  seo_description: string | null;
  status: ContentStatus;
  published_at: string | null;
}

export interface PostTagRow {
  post_id: string;
  tag_id: string;
}

export interface PostPersonRow {
  post_id: string;
  person_id: string;
}

export interface Tables {
  site_settings: SiteSettingsRow;
  navigation: NavigationRow;
  media: MediaRow[];
  seasons: SeasonRow[];
  teams: TeamRow[];
  clubs: ClubRow[];
  people: PersonRow[];
  squad_memberships: SquadMembershipRow[];
  player_season_stats: PlayerSeasonStatsRow[];
  matches: MatchRow[];
  lineups: LineupRow[];
  categories: CategoryRow[];
  tags: TagRow[];
  posts: PostRow[];
  post_tags: PostTagRow[];
  post_people: PostPersonRow[];
}
