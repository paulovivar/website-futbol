-- =====================================================================
-- Rol de solo lectura para el sitio público (apps/web)
-- plan.md: el sitio nunca escribe; solo lee contenido publicado.
--
-- Defensa en profundidad: aunque la cadena de conexión se filtre,
--   * solo puede leer (transacciones read-only forzadas),
--   * solo ve las tablas que el sitio necesita (no users ni form_submissions),
--   * las políticas RLS repiten la regla de visibilidad (publicado o
--     programado cuya hora llegó): los borradores no se pueden leer,
--   * las personas se leen por una vista que oculta la fecha de nacimiento
--     de menores y el documento de consentimiento (LOPDP).
--
-- La contraseña NO se define aquí. Se pone desde el SQL Editor de Supabase:
--   alter role web_lector with password '<contraseña larga y aleatoria>';
--
-- Cada tabla nueva que lea el sitio necesita aquí su GRANT y su política.
-- Siguen fuera, a propósito: users y form_submissions. Los formularios del
-- sitio NO escriben en la base: envían un correo (ver apps/web/lib/forms).
-- =====================================================================

create role web_lector with login noinherit nocreatedb nocreaterole nobypassrls connection limit 20;
alter role web_lector set default_transaction_read_only = on;
alter role web_lector set statement_timeout = '10s';
alter role web_lector set idle_in_transaction_session_timeout = '30s';

grant usage on schema cms to web_lector;

-- ---------------------------------------------------------------------
-- Tablas de configuración y catálogo: sin estado de publicación.
-- ---------------------------------------------------------------------
grant select on
  cms.site_settings, cms.navigation, cms.seasons, cms.teams, cms.clubs,
  cms.squad_memberships, cms.player_season_stats, cms.competitions, cms.phases,
  cms.standings, cms.categories, cms.tags
to web_lector;

create policy web_lector_lee on cms.site_settings       for select to web_lector using (true);
create policy web_lector_lee on cms.navigation          for select to web_lector using (true);
create policy web_lector_lee on cms.seasons             for select to web_lector using (true);
create policy web_lector_lee on cms.teams               for select to web_lector using (true);
create policy web_lector_lee on cms.clubs               for select to web_lector using (true);
create policy web_lector_lee on cms.squad_memberships   for select to web_lector using (true);
create policy web_lector_lee on cms.player_season_stats for select to web_lector using (true);
create policy web_lector_lee on cms.competitions        for select to web_lector using (true);
create policy web_lector_lee on cms.phases              for select to web_lector using (true);
create policy web_lector_lee on cms.standings           for select to web_lector using (true);
create policy web_lector_lee on cms.categories          for select to web_lector using (true);
create policy web_lector_lee on cms.tags                for select to web_lector using (true);

-- Portada (Entrega 3, módulo A): noticia fijada y accesos rápidos.
grant select (pinned_post_id, quick_links) on cms.home to web_lector;
create policy web_lector_lee on cms.home for select to web_lector using (true);

-- ---------------------------------------------------------------------
-- Medios: solo columnas públicas (sin uploaded_by) y nunca documentos de
-- consentimiento de menores.
-- ---------------------------------------------------------------------
-- La política no puede leer cms.people directamente (el rol no tiene acceso),
-- así que usa una función security definer acotada a esta comprobación.
create function cms.is_private_media(p_media_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from cms.people p where p.consent_document_id = p_media_id);
$$;

revoke all on function cms.is_private_media(uuid) from public;
grant execute on function cms.is_private_media(uuid) to web_lector;

grant select (id, filename, mime_type, width, height, alt, credit) on cms.media to web_lector;
create policy web_lector_lee on cms.media for select to web_lector
  using (not cms.is_private_media(id));

-- ---------------------------------------------------------------------
-- Contenido con estado: misma regla que isVisible() en el repositorio.
-- ---------------------------------------------------------------------
grant select on cms.posts, cms.matches, cms.post_tags, cms.post_people, cms.match_events, cms.lineups to web_lector;

create policy web_lector_lee on cms.posts for select to web_lector
  using (status in ('published', 'scheduled') and published_at <= now());

create policy web_lector_lee on cms.matches for select to web_lector
  using (status in ('published', 'scheduled') and published_at <= now());

-- Las tablas hijas heredan la visibilidad de su padre (la subconsulta ya
-- pasa por la RLS de posts/matches para este rol).
create policy web_lector_lee on cms.post_tags    for select to web_lector using (exists (select 1 from cms.posts p where p.id = post_id));
create policy web_lector_lee on cms.post_people  for select to web_lector using (exists (select 1 from cms.posts p where p.id = post_id));
create policy web_lector_lee on cms.match_events for select to web_lector using (exists (select 1 from cms.matches m where m.id = match_id));
create policy web_lector_lee on cms.lineups      for select to web_lector using (exists (select 1 from cms.matches m where m.id = match_id));

-- ---------------------------------------------------------------------
-- Entrega 4: B. Club, F. Multimedia, G. Cantera, H. Afición, I. Patrocinadores
-- ---------------------------------------------------------------------
grant select (id, title, slug, blocks, seo_title, seo_description, status, published_at) on cms.pages to web_lector;
grant select (id, title, slug, event_date, cover_id, related_match_id, status, published_at) on cms.galleries to web_lector;
grant select (id, title, slug, youtube_id, kind, description, related_match_id, status, published_at) on cms.videos to web_lector;
grant select (id, event_date, title, description, kind, image_id, status) on cms.timeline_events to web_lector;
grant select (id, team_id, name, slug, min_age, max_age, schedule, enrollment_info, contact_email, contact_phone, status) on cms.academy_categories to web_lector;
grant select (id, name, slug, description, image_id, reference_price, where_to_buy, sort_order, status) on cms.products to web_lector;
grant select (id, name, tier, logo_mono_id, logo_color_id, website_url, sort_order, is_active) on cms.sponsors to web_lector;
grant select (id, person_id, position, starts_on, ends_on, sort_order) on cms.board_members to web_lector;
grant select on cms.gallery_items to web_lector;

-- Con fecha de publicación: publicado, o programado cuya hora llegó.
create policy web_lector_lee on cms.pages     for select to web_lector using (status in ('published', 'scheduled') and published_at <= now());
create policy web_lector_lee on cms.galleries for select to web_lector using (status in ('published', 'scheduled') and published_at <= now());
create policy web_lector_lee on cms.videos    for select to web_lector using (status in ('published', 'scheduled') and published_at <= now());
-- Sin fecha de publicación: solo publicado.
create policy web_lector_lee on cms.timeline_events    for select to web_lector using (status = 'published');
create policy web_lector_lee on cms.academy_categories for select to web_lector using (status = 'published');
create policy web_lector_lee on cms.products           for select to web_lector using (status = 'published');
-- Patrocinadores activos y directivos con mandato vigente.
create policy web_lector_lee on cms.sponsors      for select to web_lector using (is_active);
create policy web_lector_lee on cms.board_members for select to web_lector using (ends_on is null or ends_on >= current_date);
-- Fotos de una galería: heredan la visibilidad de la galería.
create policy web_lector_lee on cms.gallery_items for select to web_lector using (exists (select 1 from cms.galleries g where g.id = gallery_id));

-- ---------------------------------------------------------------------
-- Entrega 5: sala de prensa (kit descargable). El tamaño del archivo se
-- muestra junto al enlace de descarga.
-- ---------------------------------------------------------------------
grant select (id, title, description, status, created_at) on cms.press_kits to web_lector;
grant select on cms.press_kit_files to web_lector;
grant select (filesize) on cms.media to web_lector;

create policy web_lector_lee on cms.press_kits for select to web_lector using (status = 'published');
create policy web_lector_lee on cms.press_kit_files for select to web_lector using (exists (select 1 from cms.press_kits k where k.id = press_kit_id));

-- ---------------------------------------------------------------------
-- Personas: el rol NO lee cms.people; lee esta vista, que ya filtra lo
-- publicado y anula la fecha de nacimiento de menores.
-- La vista es del dueño de la tabla (postgres), por eso puede leerla sin
-- dar acceso directo a la tabla.
-- ---------------------------------------------------------------------
create view cms.people_public with (security_barrier = true) as
select id, first_name, last_name, known_as, slug, photo_id,
       case when is_minor then null else birth_date end as birth_date,
       nationality, birthplace, height_cm, biography, is_minor, status, published_at
from cms.people
where status in ('published', 'scheduled') and published_at <= now();

comment on view cms.people_public is
  'Personas visibles para el sitio público. Sin fecha de nacimiento de menores ni documento de consentimiento (LOPDP).';

grant select on cms.people_public to web_lector;
