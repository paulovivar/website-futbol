-- =====================================================================
-- Deportivo Azogues — Esquema de contenido (modelo de datos de plan.md, sección 4)
-- Base de datos: Supabase Postgres · Esquema: cms (NO exponer en la Data API)
--
-- IMPORTANTE: si se usa Payload CMS, Payload crea y migra sus propias tablas.
-- Este archivo es el modelo de referencia / alternativa sin Payload.
-- =====================================================================

create schema if not exists cms;
set search_path = cms, public;

create extension if not exists pgcrypto;  -- gen_random_uuid()

-- ---------------------------------------------------------------------
-- Tipos enumerados
-- ---------------------------------------------------------------------
create type cms.content_status   as enum ('draft', 'scheduled', 'published', 'archived');
create type cms.user_role        as enum ('admin', 'editor_jefe', 'redactor', 'fotografo', 'gestor_deportivo', 'comercial');
create type cms.team_kind        as enum ('first_team', 'academy');
create type cms.squad_role       as enum ('player', 'head_coach', 'assistant_coach', 'goalkeeper_coach',
                                          'physical_trainer', 'doctor', 'physio', 'kit_manager', 'other');
create type cms.player_position  as enum ('goalkeeper', 'defender', 'midfielder', 'forward');
create type cms.match_status     as enum ('scheduled', 'live', 'finished', 'postponed', 'cancelled');
create type cms.match_event_type as enum ('goal', 'penalty_goal', 'own_goal', 'yellow_card', 'second_yellow',
                                          'red_card', 'sub_in', 'sub_out');
create type cms.video_kind       as enum ('highlights', 'interview', 'press_conference', 'institutional', 'other');
create type cms.timeline_kind    as enum ('foundation', 'promotion', 'relegation', 'title', 'milestone', 'figure');
create type cms.sponsor_tier     as enum ('principal', 'oficial', 'colaborador');
create type cms.form_kind        as enum ('contact', 'sponsorship', 'accreditation');
create type cms.form_status      as enum ('new', 'in_progress', 'closed', 'spam');

-- ---------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------
create or replace function cms.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- =====================================================================
-- J. Administración
-- =====================================================================
create table cms.users (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique,
  full_name   text not null,
  role        cms.user_role not null,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- =====================================================================
-- Núcleo ★ — medios
-- =====================================================================
create table cms.media (
  id           uuid primary key default gen_random_uuid(),
  filename     text not null unique,
  mime_type    text not null,
  filesize     integer not null check (filesize > 0),
  width        integer,
  height       integer,
  alt          text,                       -- obligatorio en imágenes (ver check)
  credit       text,                       -- crédito del fotógrafo
  sizes        jsonb not null default '{}'::jsonb,  -- {"400": {...}, "800": {...}, ...} WebP/AVIF
  uploaded_by  uuid references cms.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint media_alt_required_for_images
    check (mime_type not like 'image/%' or (alt is not null and length(trim(alt)) > 0))
);

-- =====================================================================
-- Núcleo ★ — personas, temporadas, equipos, clubes
-- =====================================================================
create table cms.people (
  id                   uuid primary key default gen_random_uuid(),
  first_name           text not null,
  last_name            text not null,
  known_as             text,                -- apodo deportivo
  slug                 text not null unique,
  photo_id             uuid references cms.media(id) on delete set null,
  birth_date           date,                -- nunca se expone en la API pública si is_minor
  nationality          text,
  birthplace           text,
  height_cm            smallint check (height_cm between 100 and 230),
  biography            jsonb,               -- rich text
  is_minor             boolean not null default false,
  consent_document_id  uuid references cms.media(id) on delete restrict,
  status               cms.content_status not null default 'draft',
  published_at         timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  -- LOPDP: un menor no se publica sin consentimiento escrito
  constraint people_minor_consent
    check (not is_minor or status <> 'published' or consent_document_id is not null)
);

create table cms.seasons (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,          -- "2027"
  starts_on   date not null,
  ends_on     date not null,
  is_current  boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_on > starts_on)
);
-- Solo una temporada vigente
create unique index seasons_one_current on cms.seasons (is_current) where is_current;

create table cms.teams (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,                 -- "Primer equipo", "Sub-17"
  slug        text not null unique,
  kind        cms.team_kind not null,
  sort_order  smallint not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table cms.clubs (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  short_name  text,
  slug        text not null unique,
  crest_id    uuid references cms.media(id) on delete set null,
  city        text,
  stadium     text,
  is_own_club boolean not null default false, -- true = Deportivo Azogues
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index clubs_one_own on cms.clubs (is_own_club) where is_own_club;

-- Vínculo persona–equipo–temporada (el dorsal pertenece a la temporada)
create table cms.squad_memberships (
  id            uuid primary key default gen_random_uuid(),
  person_id     uuid not null references cms.people(id) on delete cascade,
  team_id       uuid not null references cms.teams(id) on delete restrict,
  season_id     uuid not null references cms.seasons(id) on delete restrict,
  role          cms.squad_role not null,
  position      cms.player_position,
  shirt_number  smallint check (shirt_number between 1 and 99),
  joined_on     date,
  left_on       date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (person_id, team_id, season_id, role),
  constraint squad_position_only_players check (role = 'player' or position is null),
  constraint squad_number_only_players   check (role = 'player' or shirt_number is null)
);
-- Dorsal único por equipo y temporada
create unique index squad_unique_number
  on cms.squad_memberships (team_id, season_id, shirt_number)
  where shirt_number is not null;

-- =====================================================================
-- D. Competencias y partidos
-- =====================================================================
create table cms.competitions (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  slug         text not null unique,
  category     text,                         -- "Segunda Categoría", "Serie B"...
  regulations  jsonb,                        -- rich text
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table cms.phases (
  id              uuid primary key default gen_random_uuid(),
  competition_id  uuid not null references cms.competitions(id) on delete cascade,
  season_id       uuid not null references cms.seasons(id) on delete restrict,
  name            text not null,             -- "Fase de grupos", "Cuadrangular final"
  format          text,
  sort_order      smallint not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (competition_id, season_id, name)
);

create table cms.matches (
  id             uuid primary key default gen_random_uuid(),
  phase_id       uuid not null references cms.phases(id) on delete restrict,
  season_id      uuid not null references cms.seasons(id) on delete restrict,  -- para URL /partidos/[temporada]/[slug]
  team_id        uuid not null references cms.teams(id) on delete restrict,    -- equipo propio que juega
  slug           text not null,
  home_club_id   uuid not null references cms.clubs(id) on delete restrict,
  away_club_id   uuid not null references cms.clubs(id) on delete restrict,
  kickoff_at     timestamptz,                -- null = fecha por confirmar
  venue          text,
  matchday       text,                       -- "Fecha 5"
  match_status   cms.match_status not null default 'scheduled',
  home_score     smallint check (home_score >= 0),
  away_score     smallint check (away_score >= 0),
  preview        jsonb,                      -- previa (rich text)
  report         jsonb,                      -- crónica (rich text)
  squad_call     jsonb,                      -- convocatoria
  tickets_url    text,
  status         cms.content_status not null default 'draft',
  published_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (season_id, slug),
  check (home_club_id <> away_club_id),
  check (match_status <> 'finished' or (home_score is not null and away_score is not null))
);
create index matches_kickoff_idx on cms.matches (kickoff_at);

create table cms.match_events (
  id          uuid primary key default gen_random_uuid(),
  match_id    uuid not null references cms.matches(id) on delete cascade,
  minute      smallint not null check (minute between 0 and 130),
  added_time  smallint check (added_time between 0 and 30),
  event_type  cms.match_event_type not null,
  club_id     uuid not null references cms.clubs(id) on delete restrict,
  person_id   uuid references cms.people(id) on delete set null,  -- null si es jugador rival sin ficha
  player_name text,                                              -- nombre libre para rivales
  note        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (person_id is not null or player_name is not null)
);
create index match_events_match_idx on cms.match_events (match_id, minute);

create table cms.lineups (
  id            uuid primary key default gen_random_uuid(),
  match_id      uuid not null references cms.matches(id) on delete cascade,
  person_id     uuid not null references cms.people(id) on delete restrict,
  is_starter    boolean not null,
  shirt_number  smallint check (shirt_number between 1 and 99),
  position      cms.player_position,
  is_captain    boolean not null default false,
  sort_order    smallint not null default 0,
  unique (match_id, person_id)
);

create table cms.standings (
  id               uuid primary key default gen_random_uuid(),
  phase_id         uuid not null references cms.phases(id) on delete cascade,
  club_id          uuid not null references cms.clubs(id) on delete restrict,
  position         smallint not null check (position > 0),
  played           smallint not null default 0 check (played >= 0),
  won              smallint not null default 0 check (won >= 0),
  drawn            smallint not null default 0 check (drawn >= 0),
  lost             smallint not null default 0 check (lost >= 0),
  goals_for        smallint not null default 0 check (goals_for >= 0),
  goals_against    smallint not null default 0 check (goals_against >= 0),
  goal_difference  smallint generated always as (goals_for - goals_against) stored,
  points           smallint not null default 0,
  updated_at       timestamptz not null default now(),
  unique (phase_id, club_id),
  check (played = won + drawn + lost)
);

-- =====================================================================
-- C. Primer equipo — estadísticas
-- =====================================================================
create table cms.player_season_stats (
  id            uuid primary key default gen_random_uuid(),
  person_id     uuid not null references cms.people(id) on delete cascade,
  season_id     uuid not null references cms.seasons(id) on delete restrict,
  team_id       uuid not null references cms.teams(id) on delete restrict,
  appearances   smallint not null default 0 check (appearances >= 0),
  starts        smallint not null default 0 check (starts >= 0),
  minutes       integer  not null default 0 check (minutes >= 0),
  goals         smallint not null default 0 check (goals >= 0),
  assists       smallint not null default 0 check (assists >= 0),
  yellow_cards  smallint not null default 0 check (yellow_cards >= 0),
  red_cards     smallint not null default 0 check (red_cards >= 0),
  updated_at    timestamptz not null default now(),
  unique (person_id, season_id, team_id)
);

-- =====================================================================
-- E. Noticias
-- =====================================================================
create table cms.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,          -- Institucional, Primer equipo, Cantera, Fichajes, Comunicados
  slug        text not null unique,
  color       text check (color ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order  smallint not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table cms.tags (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  slug        text not null unique,
  created_at  timestamptz not null default now()
);

create table cms.posts (
  id                 uuid primary key default gen_random_uuid(),
  title              text not null,
  slug               text not null unique,   -- URL /noticias/[año]/[mes]/[slug]
  excerpt            text check (length(excerpt) <= 300),
  body               jsonb not null,         -- rich text
  category_id        uuid not null references cms.categories(id) on delete restrict,
  featured_image_id  uuid references cms.media(id) on delete set null,
  related_match_id   uuid references cms.matches(id) on delete set null,
  author_id          uuid references cms.users(id) on delete set null,
  seo_title          text,
  seo_description    text,
  status             cms.content_status not null default 'draft',
  published_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  check (status not in ('published', 'scheduled') or published_at is not null)
);
create index posts_published_idx on cms.posts (status, published_at desc);

create table cms.post_tags (
  post_id  uuid not null references cms.posts(id) on delete cascade,
  tag_id   uuid not null references cms.tags(id)  on delete cascade,
  primary key (post_id, tag_id)
);

create table cms.post_people (
  post_id    uuid not null references cms.posts(id)  on delete cascade,
  person_id  uuid not null references cms.people(id) on delete cascade,
  primary key (post_id, person_id)
);

-- =====================================================================
-- F. Multimedia
-- =====================================================================
create table cms.galleries (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  slug              text not null unique,
  event_date        date,
  cover_id          uuid references cms.media(id) on delete set null,
  related_match_id  uuid references cms.matches(id) on delete set null,
  status            cms.content_status not null default 'draft',
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table cms.gallery_items (
  gallery_id  uuid not null references cms.galleries(id) on delete cascade,
  media_id    uuid not null references cms.media(id) on delete restrict,
  sort_order  smallint not null default 0,
  caption     text,
  primary key (gallery_id, media_id)
);

create table cms.videos (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  slug              text not null unique,
  youtube_id        text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  kind              cms.video_kind not null,
  description       text,
  related_match_id  uuid references cms.matches(id) on delete set null,
  status            cms.content_status not null default 'draft',
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- =====================================================================
-- G. Formativas
-- =====================================================================
create table cms.academy_categories (
  id                 uuid primary key default gen_random_uuid(),
  team_id            uuid not null unique references cms.teams(id) on delete cascade,
  name               text not null,          -- "Sub-15"
  slug               text not null unique,
  min_age            smallint,
  max_age            smallint,
  schedule           jsonb,                  -- [{día, hora, lugar}]
  enrollment_info    jsonb,                  -- rich text
  contact_email      text,
  contact_phone      text,
  status             cms.content_status not null default 'draft',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  check (min_age is null or max_age is null or min_age <= max_age)
);
-- Los entrenadores de cada categoría salen de squad_memberships (role <> 'player') del team_id.

-- =====================================================================
-- B. Institucional
-- =====================================================================
create table cms.timeline_events (
  id           uuid primary key default gen_random_uuid(),
  event_date   date not null,
  title        text not null,
  description  jsonb,
  kind         cms.timeline_kind not null,
  image_id     uuid references cms.media(id) on delete set null,
  status       cms.content_status not null default 'draft',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table cms.board_members (
  id          uuid primary key default gen_random_uuid(),
  person_id   uuid not null references cms.people(id) on delete cascade,
  position    text not null,                 -- "Presidente"
  starts_on   date,
  ends_on     date,
  sort_order  smallint not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table cms.pages (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  slug             text not null unique,     -- "club/mision-vision", "aficion/entradas", "legales/privacidad"
  blocks           jsonb not null default '[]'::jsonb,
  seo_title        text,
  seo_description  text,
  status           cms.content_status not null default 'draft',
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- =====================================================================
-- H. Aficionados
-- =====================================================================
create table cms.products (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  slug             text not null unique,
  description      text,
  image_id         uuid references cms.media(id) on delete set null,
  reference_price  numeric(10,2) check (reference_price >= 0),  -- USD, solo informativo en el MVP
  where_to_buy     text,
  sort_order       smallint not null default 0,
  status           cms.content_status not null default 'draft',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- =====================================================================
-- I. Patrocinadores
-- =====================================================================
create table cms.sponsors (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  tier            cms.sponsor_tier not null,
  logo_mono_id    uuid references cms.media(id) on delete set null,
  logo_color_id   uuid references cms.media(id) on delete set null,
  website_url     text,
  sort_order      smallint not null default 0,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- =====================================================================
-- Sala de prensa
-- =====================================================================
create table cms.press_kits (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  status       cms.content_status not null default 'draft',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table cms.press_kit_files (
  press_kit_id  uuid not null references cms.press_kits(id) on delete cascade,
  media_id      uuid not null references cms.media(id) on delete restrict,
  sort_order    smallint not null default 0,
  primary key (press_kit_id, media_id)
);

-- =====================================================================
-- Formularios (contacto, patrocinio, acreditación)
-- =====================================================================
create table cms.form_submissions (
  id           uuid primary key default gen_random_uuid(),
  kind         cms.form_kind not null,
  name         text not null,
  email        text not null,
  phone        text,
  organization text,
  message      text,
  data         jsonb not null default '{}'::jsonb,  -- campos específicos del formulario
  form_status  cms.form_status not null default 'new',
  handled_by   uuid references cms.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index form_submissions_kind_idx on cms.form_submissions (kind, created_at desc);

-- =====================================================================
-- Globals (una sola fila cada uno)
-- =====================================================================
create table cms.site_settings (
  id                    boolean primary key default true check (id),
  site_name             text not null default 'Deportivo Azogues',
  default_seo_title     text,
  default_seo_desc      text,
  default_og_image_id   uuid references cms.media(id) on delete set null,
  social_links          jsonb not null default '{}'::jsonb,  -- {"instagram": "...", ...}
  contact               jsonb not null default '{}'::jsonb,  -- correos por área, teléfono, dirección
  updated_at            timestamptz not null default now()
);

create table cms.navigation (
  id           boolean primary key default true check (id),
  main_menu    jsonb not null default '[]'::jsonb,
  footer_menu  jsonb not null default '[]'::jsonb,
  mobile_bar   jsonb not null default '[]'::jsonb,
  updated_at   timestamptz not null default now()
);

create table cms.home (
  id                 boolean primary key default true check (id),
  pinned_post_id     uuid references cms.posts(id) on delete set null,
  quick_links        jsonb not null default '[]'::jsonb,
  updated_at         timestamptz not null default now()
);

insert into cms.site_settings default values;
insert into cms.navigation    default values;
insert into cms.home          default values;

-- ---------------------------------------------------------------------
-- Triggers de updated_at en todas las tablas que tienen la columna
-- ---------------------------------------------------------------------
do $$
declare t record;
begin
  for t in
    select table_name from information_schema.columns
    where table_schema = 'cms' and column_name = 'updated_at'
  loop
    execute format(
      'create trigger %I before update on cms.%I for each row execute function cms.set_updated_at()',
      t.table_name || '_set_updated_at', t.table_name);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Seguridad: RLS activado sin políticas = nadie accede por la API de Supabase.
-- El CMS se conecta con el rol postgres (o uno dedicado), que no pasa por RLS.
-- Además: NO agregar "cms" en Settings → API → Exposed schemas.
-- ---------------------------------------------------------------------
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'cms'
  loop
    execute format('alter table cms.%I enable row level security', t.tablename);
  end loop;
end $$;

revoke all on schema cms from anon, authenticated;
