/**
 * Filas tal como salen del esquema cms de Supabase (snake_case).
 * Es la frontera entre el origen de datos y el resto del sitio: cuando llegue
 * Payload (F2), solo cambia quién llena estas tablas.
 */
import type {
  ContentStatus,
  MatchEventType,
  MatchStatus,
  PageBlock,
  PlayerPosition,
  RichText,
  SponsorTier,
  SquadRole,
  TimelineKind,
  VideoKind,
} from "@azogues/domain";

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

export interface HomeRow {
  pinned_post_id: string | null;
  quick_links: MenuItem[];
}

export interface MediaRow {
  id: string;
  filename: string;
  mime_type: string;
  filesize?: number | null;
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

export interface CompetitionRow {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  regulations: RichText | null;
}

export interface PhaseRow {
  id: string;
  competition_id: string;
  season_id: string;
  name: string;
  format: string | null;
  sort_order: number;
}

export interface MatchRow {
  id: string;
  slug: string;
  phase_id: string;
  season_id: string;
  team_id: string;
  home_club_id: string;
  away_club_id: string;
  kickoff_at: string | null;
  venue: string | null;
  matchday: string | null;
  match_status: MatchStatus;
  home_score: number | null;
  away_score: number | null;
  preview: RichText | null;
  report: RichText | null;
  tickets_url: string | null;
  status: ContentStatus;
  published_at: string | null;
}

export interface MatchEventRow {
  id: string;
  match_id: string;
  minute: number;
  added_time: number | null;
  event_type: MatchEventType;
  club_id: string;
  person_id: string | null;
  player_name: string | null;
  note: string | null;
}

export interface LineupRow {
  match_id: string;
  person_id: string;
  is_starter: boolean;
  shirt_number: number | null;
  position: PlayerPosition | null;
  is_captain: boolean;
  sort_order: number;
}

export interface StandingRowDb {
  phase_id: string;
  club_id: string;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
  updated_at: string | null;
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

// Entrega 4 ------------------------------------------------------------------

export interface PageRow {
  id: string;
  title: string;
  slug: string;
  blocks: PageBlock[];
  seo_title: string | null;
  seo_description: string | null;
  status: ContentStatus;
  published_at: string | null;
}

export interface GalleryRow {
  id: string;
  title: string;
  slug: string;
  event_date: string | null;
  cover_id: string | null;
  related_match_id: string | null;
  status: ContentStatus;
  published_at: string | null;
}

export interface GalleryItemRow {
  gallery_id: string;
  media_id: string;
  sort_order: number;
  caption: string | null;
}

export interface VideoRow {
  id: string;
  title: string;
  slug: string;
  youtube_id: string;
  kind: VideoKind;
  description: string | null;
  related_match_id: string | null;
  status: ContentStatus;
  published_at: string | null;
}

export interface TimelineEventRow {
  id: string;
  event_date: string;
  title: string;
  description: RichText | null;
  kind: TimelineKind;
  image_id: string | null;
  status: ContentStatus;
}

export interface AcademyCategoryRow {
  id: string;
  team_id: string | null;
  name: string;
  slug: string;
  min_age: number | null;
  max_age: number | null;
  schedule: Array<{ dia: string; hora: string; lugar: string }>;
  enrollment_info: RichText | null;
  contact_email: string | null;
  contact_phone: string | null;
  status: ContentStatus;
}

export interface ProductRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_id: string | null;
  reference_price: number | string | null;
  where_to_buy: string | null;
  sort_order: number;
  status: ContentStatus;
}

export interface SponsorRow {
  id: string;
  name: string;
  tier: SponsorTier;
  logo_mono_id: string | null;
  logo_color_id: string | null;
  website_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface BoardMemberRow {
  id: string;
  person_id: string;
  position: string;
  starts_on: string | null;
  ends_on: string | null;
  sort_order: number;
}

// Entrega 5 ------------------------------------------------------------------

export interface PressKitRow {
  id: string;
  title: string;
  description: string | null;
  status: ContentStatus;
  created_at: string;
}

export interface PressKitFileRow {
  press_kit_id: string;
  media_id: string;
  sort_order: number;
}

export interface Tables {
  site_settings: SiteSettingsRow;
  navigation: NavigationRow;
  home: HomeRow;
  media: MediaRow[];
  seasons: SeasonRow[];
  teams: TeamRow[];
  clubs: ClubRow[];
  people: PersonRow[];
  squad_memberships: SquadMembershipRow[];
  player_season_stats: PlayerSeasonStatsRow[];
  competitions: CompetitionRow[];
  phases: PhaseRow[];
  matches: MatchRow[];
  match_events: MatchEventRow[];
  lineups: LineupRow[];
  standings: StandingRowDb[];
  categories: CategoryRow[];
  tags: TagRow[];
  posts: PostRow[];
  post_tags: PostTagRow[];
  post_people: PostPersonRow[];
  pages: PageRow[];
  galleries: GalleryRow[];
  gallery_items: GalleryItemRow[];
  videos: VideoRow[];
  timeline_events: TimelineEventRow[];
  academy_categories: AcademyCategoryRow[];
  products: ProductRow[];
  sponsors: SponsorRow[];
  board_members: BoardMemberRow[];
  press_kits: PressKitRow[];
  press_kit_files: PressKitFileRow[];
}
