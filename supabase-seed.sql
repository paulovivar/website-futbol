-- =====================================================================
-- Deportivo Azogues — Datos de ejemplo para el esquema cms (solo desarrollo/staging)
-- Personas, rivales, patrocinadores, resultados y correos son FICTICIOS.
-- Datos reales usados: nombre del club, ciudad, estadio y fechas históricas
-- del documento de requisitos (validar con el club antes de producción).
-- Se ejecuta sobre un esquema cms recién creado (vacío).
-- =====================================================================
begin;

-- ---------------------------------------------------------------------
-- Usuarios del panel (uno por rol)
-- ---------------------------------------------------------------------
insert into cms.users (email, full_name, role) values
  ('admin@example.com',      'Admin Ejemplo',        'admin'),
  ('editorjefe@example.com', 'Lucía Encalada',       'editor_jefe'),
  ('redactor@example.com',   'Santiago Mora',        'redactor'),
  ('fotografo@example.com',  'Daniela Rivera',       'fotografo'),
  ('deportivo@example.com',  'Iván Crespo',          'gestor_deportivo'),
  ('comercial@example.com',  'Verónica Andrade',     'comercial');

-- ---------------------------------------------------------------------
-- Medios
-- ---------------------------------------------------------------------
insert into cms.media (filename, mime_type, filesize, width, height, alt, credit, uploaded_by)
select v.filename, v.mime, v.size, v.w, v.h, v.alt, v.credit, u.id
from (values
  ('escudo-deportivo-azogues.svg',       'image/svg+xml',    18432,  512,  512, 'Escudo del Deportivo Azogues',                              null),
  ('estadio-jorge-andrade-cantos.webp',  'image/webp',      284113, 1920, 1080, 'Vista panorámica del estadio Jorge Andrade Cantos lleno',  'Daniela Rivera'),
  ('jugador-danny-cabrera.webp',         'image/webp',       96220,  800, 1000, 'Danny Cabrera con la camiseta del club',                    'Daniela Rivera'),
  ('jugador-christian-vintimilla.webp',  'image/webp',       94108,  800, 1000, 'Christian Vintimilla con la camiseta del club',             'Daniela Rivera'),
  ('jugador-andres-quizhpi.webp',        'image/webp',       91877,  800, 1000, 'Andrés Quizhpi con el uniforme de arquero',                 'Daniela Rivera'),
  ('partido-azogues-union-canari-01.webp','image/webp',     231904, 1920, 1280, 'Danny Cabrera celebra el primer gol ante Unión Cañari',     'Daniela Rivera'),
  ('partido-azogues-union-canari-02.webp','image/webp',     219773, 1920, 1280, 'La hinchada guacamaya en la tribuna principal',             'Daniela Rivera'),
  ('partido-azogues-paute-01.webp',      'image/webp',      225610, 1920, 1280, 'Jefferson Loja remata para el 1-0 ante Deportivo Paute',    'Daniela Rivera'),
  ('noticia-cantera-2027.webp',          'image/webp',      176002, 1600,  900, 'Juveniles de la cantera durante un entrenamiento',          'Daniela Rivera'),
  ('patrocinador-guacamayo-mono.svg',    'image/svg+xml',     6120,  400,  160, 'Logo de Ferretería El Guacamayo',                           null),
  ('patrocinador-guacamayo-color.svg',   'image/svg+xml',     8840,  400,  160, 'Logo de Ferretería El Guacamayo',                           null),
  ('patrocinador-cooperativa-mono.svg',  'image/svg+xml',     5930,  400,  160, 'Logo de Cooperativa Cañari de Ahorro',                      null),
  ('patrocinador-cooperativa-color.svg', 'image/svg+xml',     8410,  400,  160, 'Logo de Cooperativa Cañari de Ahorro',                      null),
  ('consentimiento-mateo-guaman.pdf',    'application/pdf', 120554, null, null, null,                                                        null),
  ('kit-prensa-2026.zip',                'application/zip',4821330, null, null, null,                                                        null)
) as v(filename, mime, size, w, h, alt, credit)
cross join (select id from cms.users where email = 'fotografo@example.com') u;

-- ---------------------------------------------------------------------
-- Temporadas, equipos y clubes
-- ---------------------------------------------------------------------
insert into cms.seasons (name, starts_on, ends_on, is_current) values
  ('2026', '2026-03-01', '2026-12-31', true),
  ('2027', '2027-03-01', '2027-12-31', false);

insert into cms.teams (name, slug, kind, sort_order) values
  ('Primer equipo', 'primer-equipo', 'first_team', 1),
  ('Sub-17',        'sub-17',        'academy',    2),
  ('Sub-15',        'sub-15',        'academy',    3);

insert into cms.clubs (name, short_name, slug, crest_id, city, stadium, is_own_club)
values ('Deportivo Azogues', 'Azogues', 'deportivo-azogues',
        (select id from cms.media where filename = 'escudo-deportivo-azogues.svg'),
        'Azogues', 'Estadio Jorge Andrade Cantos', true);

insert into cms.clubs (name, short_name, slug, city, stadium) values
  ('Unión Cañari',         'U. Cañari',  'union-canari',        'Cañar',     'Estadio Municipal de Cañar'),
  ('Atlético Biblián',     'Biblián',    'atletico-biblian',    'Biblián',   'Estadio Municipal de Biblián'),
  ('Deportivo Paute FC',   'Paute',      'deportivo-paute',     'Paute',     'Estadio Municipal de Paute'),
  ('Club Sport Gualaceo',  'Gualaceo',   'club-sport-gualaceo', 'Gualaceo',  'Estadio Municipal de Gualaceo'),
  ('Juventud Tambo',       'J. Tambo',   'juventud-tambo',      'El Tambo',  'Complejo Deportivo El Tambo');

-- ---------------------------------------------------------------------
-- Personas
-- ---------------------------------------------------------------------
insert into cms.people (first_name, last_name, known_as, slug, birth_date, nationality, birthplace, height_cm, is_minor, status, published_at)
values
  -- Primer equipo
  ('Andrés',     'Quizhpi',     null,        'andres-quizhpi',      '1996-02-14', 'Ecuador', 'Azogues',  186, false, 'published', '2026-03-01 12:00Z'),
  ('Marco',      'Sigüenza',    null,        'marco-siguenza',      '2001-07-30', 'Ecuador', 'Cuenca',   183, false, 'published', '2026-03-01 12:00Z'),
  ('Luis',       'Guamán',      null,        'luis-guaman',         '1999-11-05', 'Ecuador', 'Azogues',  175, false, 'published', '2026-03-01 12:00Z'),
  ('Carlos',     'Pañi',        null,        'carlos-pani',         '1997-04-22', 'Ecuador', 'Biblián',  182, false, 'published', '2026-03-01 12:00Z'),
  ('Jonathan',   'Ochoa',       null,        'jonathan-ochoa',      '1995-09-17', 'Ecuador', 'Azogues',  184, false, 'published', '2026-03-01 12:00Z'),
  ('Diego',      'Calle',       null,        'diego-calle',         '2000-01-09', 'Ecuador', 'Déleg',    172, false, 'published', '2026-03-01 12:00Z'),
  ('Bryan',      'Zhunio',      null,        'bryan-zhunio',        '1998-06-03', 'Ecuador', 'Azogues',  170, false, 'published', '2026-03-01 12:00Z'),
  ('Kevin',      'Peralta',     null,        'kevin-peralta',       '2002-12-11', 'Ecuador', 'Cañar',    173, false, 'published', '2026-03-01 12:00Z'),
  ('Christian',  'Vintimilla',  null,        'christian-vintimilla','1994-03-28', 'Ecuador', 'Cuenca',   176, false, 'published', '2026-03-01 12:00Z'),
  ('Pablo',      'Tenesaca',    null,        'pablo-tenesaca',      '2003-05-19', 'Ecuador', 'Azogues',  171, false, 'published', '2026-03-01 12:00Z'),
  ('Jefferson',  'Loja',        null,        'jefferson-loja',      '2001-08-25', 'Ecuador', 'Azogues',  168, false, 'published', '2026-03-01 12:00Z'),
  ('Danny',      'Cabrera',     'el Tanque', 'danny-cabrera',       '1997-10-02', 'Ecuador', 'Azogues',  181, false, 'published', '2026-03-01 12:00Z'),
  ('Erick',      'Morocho',     null,        'erick-morocho',       '2000-02-27', 'Ecuador', 'Biblián',  174, false, 'published', '2026-03-01 12:00Z'),
  ('Steven',     'Bermeo',      null,        'steven-bermeo',       '2004-09-14', 'Ecuador', 'Azogues',  177, false, 'published', '2026-03-01 12:00Z'),
  -- Cuerpo técnico y médico
  ('Fernando',   'Ullauri',     null,        'fernando-ullauri',    '1975-05-08', 'Ecuador', 'Azogues',  null, false, 'published', '2026-03-01 12:00Z'),
  ('Galo',       'Reinoso',     null,        'galo-reinoso',        '1980-10-21', 'Ecuador', 'Cuenca',   null, false, 'published', '2026-03-01 12:00Z'),
  ('Mariana',    'Vázquez',     null,        'mariana-vazquez',     '1986-01-15', 'Ecuador', 'Azogues',  null, false, 'published', '2026-03-01 12:00Z'),
  -- Formativas (entrenadores y juveniles menores de edad)
  ('Raúl',       'Cárdenas',    null,        'raul-cardenas',       '1983-07-04', 'Ecuador', 'Azogues',  null, false, 'published', '2026-03-01 12:00Z'),
  ('Patricio',   'León',        null,        'patricio-leon',       '1988-03-12', 'Ecuador', 'Azogues',  null, false, 'published', '2026-03-01 12:00Z'),
  ('Mateo',      'Guamán',      null,        'mateo-guaman',        '2010-04-12', 'Ecuador', 'Azogues',  null, true,  'draft',     null),  -- se publica tras adjuntar el consentimiento
  ('Joel',       'Sinchi',      null,        'joel-sinchi',         '2012-08-03', 'Ecuador', 'Azogues',  null, true,  'draft',     null),
  -- Directiva
  ('Hernán',     'Palacios',    null,        'hernan-palacios',     '1968-11-30', 'Ecuador', 'Azogues',  null, false, 'published', '2026-03-01 12:00Z'),
  ('Rosa',       'Abad',        null,        'rosa-abad',           '1972-06-18', 'Ecuador', 'Azogues',  null, false, 'published', '2026-03-01 12:00Z');

update cms.people set photo_id = (select id from cms.media where filename = 'jugador-danny-cabrera.webp')        where slug = 'danny-cabrera';
update cms.people set photo_id = (select id from cms.media where filename = 'jugador-christian-vintimilla.webp') where slug = 'christian-vintimilla';
update cms.people set photo_id = (select id from cms.media where filename = 'jugador-andres-quizhpi.webp')       where slug = 'andres-quizhpi';
-- Menor de edad: primero el consentimiento, luego la publicación (lo exige people_minor_consent)
update cms.people set consent_document_id = (select id from cms.media where filename = 'consentimiento-mateo-guaman.pdf'),
                      status = 'published', published_at = '2026-04-01 12:00Z'
where slug = 'mateo-guaman';
update cms.people set biography = '{"root":{"children":[{"type":"paragraph","text":"Delantero formado en Azogues. Goleador del equipo en la temporada 2026."}]}}'::jsonb
  where slug = 'danny-cabrera';

-- ---------------------------------------------------------------------
-- Plantillas 2026 (dorsal por temporada)
-- ---------------------------------------------------------------------
insert into cms.squad_memberships (person_id, team_id, season_id, role, position, shirt_number, joined_on)
select p.id, t.id, s.id, v.role::cms.squad_role, v.pos::cms.player_position, v.num, '2026-03-01'::date
from (values
  ('andres-quizhpi',       'primer-equipo', 'player',     'goalkeeper',  1),
  ('marco-siguenza',       'primer-equipo', 'player',     'goalkeeper', 12),
  ('luis-guaman',          'primer-equipo', 'player',     'defender',    2),
  ('carlos-pani',          'primer-equipo', 'player',     'defender',    3),
  ('jonathan-ochoa',       'primer-equipo', 'player',     'defender',    4),
  ('diego-calle',          'primer-equipo', 'player',     'defender',    5),
  ('bryan-zhunio',         'primer-equipo', 'player',     'midfielder',  6),
  ('kevin-peralta',        'primer-equipo', 'player',     'midfielder',  8),
  ('christian-vintimilla', 'primer-equipo', 'player',     'midfielder', 10),
  ('pablo-tenesaca',       'primer-equipo', 'player',     'midfielder', 14),
  ('jefferson-loja',       'primer-equipo', 'player',     'forward',     7),
  ('danny-cabrera',        'primer-equipo', 'player',     'forward',     9),
  ('erick-morocho',        'primer-equipo', 'player',     'forward',    11),
  ('steven-bermeo',        'primer-equipo', 'player',     'forward',    19),
  ('fernando-ullauri',     'primer-equipo', 'head_coach',      null,  null),
  ('galo-reinoso',         'primer-equipo', 'assistant_coach', null,  null),
  ('mariana-vazquez',      'primer-equipo', 'doctor',          null,  null),
  ('raul-cardenas',        'sub-17',        'head_coach',      null,  null),
  ('patricio-leon',        'sub-15',        'head_coach',      null,  null),
  ('mateo-guaman',         'sub-17',        'player',     'forward',     9),
  ('joel-sinchi',          'sub-15',        'player',     'midfielder',  8)
) as v(slug, team, role, pos, num)
join cms.people  p on p.slug = v.slug
join cms.teams   t on t.slug = v.team
join cms.seasons s on s.name = '2026';

-- ---------------------------------------------------------------------
-- Competición, fase y partidos
-- ---------------------------------------------------------------------
insert into cms.competitions (name, slug, category, regulations) values
  ('Segunda Categoría — Campeonato provincial del Cañar', 'segunda-categoria-canar', 'Segunda Categoría',
   '{"root":{"children":[{"type":"paragraph","text":"Todos contra todos a dos vueltas; los dos primeros clasifican a la fase zonal."}]}}'::jsonb);

insert into cms.phases (competition_id, season_id, name, format, sort_order)
select c.id, s.id, 'Fase provincial', 'Todos contra todos, ida y vuelta', 1
from cms.competitions c, cms.seasons s
where c.slug = 'segunda-categoria-canar' and s.name = '2026';

insert into cms.matches (phase_id, season_id, team_id, slug, home_club_id, away_club_id, kickoff_at, venue, matchday,
                         match_status, home_score, away_score, status, published_at, preview, report)
select ph.id, s.id, t.id, v.slug, hc.id, ac.id, v.kickoff::timestamptz, v.venue, v.matchday,
       v.mstatus::cms.match_status, v.hs, v.aws, 'published', v.pub::timestamptz,
       jsonb_build_object('root', jsonb_build_object('children', jsonb_build_array(jsonb_build_object('type','paragraph','text', v.preview)))),
       case when v.report is null then null
            else jsonb_build_object('root', jsonb_build_object('children', jsonb_build_array(jsonb_build_object('type','paragraph','text', v.report)))) end
from (values
  ('azogues-vs-union-canari',         'deportivo-azogues',   'union-canari',        '2026-10-18 20:30Z', 'Estadio Jorge Andrade Cantos', 'Fecha 1', 'finished',  2,    1,    '2026-10-16 15:00Z',
   'Debut en casa ante Unión Cañari.', 'Los Guacamayos ganaron 2-1 con goles de Cabrera y Vintimilla de penal.'),
  ('atletico-biblian-vs-azogues',     'atletico-biblian',    'deportivo-azogues',   '2026-10-25 20:00Z', 'Estadio Municipal de Biblián', 'Fecha 2', 'finished',  0,    0,    '2026-10-23 15:00Z',
   'Visita a Biblián en el clásico cercano.', 'Empate sin goles en un partido cerrado.'),
  ('azogues-vs-deportivo-paute',      'deportivo-azogues',   'deportivo-paute',     '2026-11-08 20:30Z', 'Estadio Jorge Andrade Cantos', 'Fecha 3', 'finished',  3,    0,    '2026-11-06 15:00Z',
   'Partido en casa ante Deportivo Paute.', 'Goleada 3-0 con tantos de Loja, Cabrera y Morocho.'),
  ('club-sport-gualaceo-vs-azogues',  'club-sport-gualaceo', 'deportivo-azogues',   '2026-11-22 20:00Z', 'Estadio Municipal de Gualaceo','Fecha 4', 'finished',  2,    1,    '2026-11-20 15:00Z',
   'Visita al líder del torneo.', 'Derrota 2-1; Cabrera descontó y Pañi fue expulsado.'),
  ('azogues-vs-juventud-tambo',       'deportivo-azogues',   'juventud-tambo',      '2026-12-13 20:30Z', 'Estadio Jorge Andrade Cantos', 'Fecha 5', 'scheduled', null, null, '2026-12-01 15:00Z',
   'Volvemos a casa para recibir a Juventud Tambo.', null),
  ('union-canari-vs-azogues',         'union-canari',        'deportivo-azogues',   '2026-12-20 20:00Z', 'Estadio Municipal de Cañar',   'Fecha 6', 'scheduled', null, null, '2026-12-01 15:00Z',
   'Revancha en Cañar.', null)
) as v(slug, home, away, kickoff, venue, matchday, mstatus, hs, aws, pub, preview, report)
join cms.clubs hc on hc.slug = v.home
join cms.clubs ac on ac.slug = v.away
join cms.seasons s on s.name = '2026'
join cms.teams t on t.slug = 'primer-equipo'
join cms.phases ph on ph.season_id = s.id and ph.name = 'Fase provincial';

update cms.matches set tickets_url = 'https://example.com/entradas/azogues-vs-juventud-tambo'
where slug = 'azogues-vs-juventud-tambo';

-- Eventos de partido (goles, tarjetas, cambios)
insert into cms.match_events (match_id, minute, event_type, club_id, person_id, player_name)
select m.id, v.minute, v.etype::cms.match_event_type, c.id, p.id, v.pname
from (values
  ('azogues-vs-union-canari',        23, 'goal',         'deportivo-azogues',   'danny-cabrera',        null),
  ('azogues-vs-union-canari',        55, 'yellow_card',  'deportivo-azogues',   'jonathan-ochoa',       null),
  ('azogues-vs-union-canari',        67, 'penalty_goal', 'deportivo-azogues',   'christian-vintimilla', null),
  ('azogues-vs-union-canari',        70, 'sub_out',      'deportivo-azogues',   'erick-morocho',        null),
  ('azogues-vs-union-canari',        70, 'sub_in',       'deportivo-azogues',   'steven-bermeo',        null),
  ('azogues-vs-union-canari',        80, 'goal',         'union-canari',        null,                   'J. Pérez'),
  ('atletico-biblian-vs-azogues',    40, 'yellow_card',  'deportivo-azogues',   'bryan-zhunio',         null),
  ('azogues-vs-deportivo-paute',     12, 'goal',         'deportivo-azogues',   'jefferson-loja',       null),
  ('azogues-vs-deportivo-paute',     50, 'goal',         'deportivo-azogues',   'danny-cabrera',        null),
  ('azogues-vs-deportivo-paute',     88, 'goal',         'deportivo-azogues',   'erick-morocho',        null),
  ('club-sport-gualaceo-vs-azogues', 30, 'goal',         'deportivo-azogues',   'danny-cabrera',        null),
  ('club-sport-gualaceo-vs-azogues', 55, 'goal',         'club-sport-gualaceo', null,                   'M. Saquicela'),
  ('club-sport-gualaceo-vs-azogues', 75, 'red_card',     'deportivo-azogues',   'carlos-pani',          null),
  ('club-sport-gualaceo-vs-azogues', 82, 'goal',         'club-sport-gualaceo', null,                   'R. Tapia')
) as v(match_slug, minute, etype, club, person, pname)
join cms.matches m on m.slug = v.match_slug
join cms.clubs   c on c.slug = v.club
left join cms.people p on p.slug = v.person;

-- Alineación del primer partido
insert into cms.lineups (match_id, person_id, is_starter, shirt_number, position, is_captain, sort_order)
select m.id, p.id, v.starter, v.num, v.pos::cms.player_position, v.captain, v.ord
from (values
  ('andres-quizhpi',        true,   1, 'goalkeeper', false,  1),
  ('luis-guaman',           true,   2, 'defender',   false,  2),
  ('carlos-pani',           true,   3, 'defender',   false,  3),
  ('jonathan-ochoa',        true,   4, 'defender',   false,  4),
  ('diego-calle',           true,   5, 'defender',   false,  5),
  ('bryan-zhunio',          true,   6, 'midfielder', false,  6),
  ('kevin-peralta',         true,   8, 'midfielder', false,  7),
  ('christian-vintimilla',  true,  10, 'midfielder', true,   8),
  ('jefferson-loja',        true,   7, 'forward',    false,  9),
  ('danny-cabrera',         true,   9, 'forward',    false, 10),
  ('erick-morocho',         true,  11, 'forward',    false, 11),
  ('pablo-tenesaca',        false, 14, 'midfielder', false, 12),
  ('steven-bermeo',         false, 19, 'forward',    false, 13)
) as v(slug, starter, num, pos, captain, ord)
join cms.people p on p.slug = v.slug
join cms.matches m on m.slug = 'azogues-vs-union-canari';

-- Tabla de posiciones (coherente: G = P, GF = GC, empates en pares)
insert into cms.standings (phase_id, club_id, position, played, won, drawn, lost, goals_for, goals_against, points)
select ph.id, c.id, v.pos, 4, v.w, v.d, v.l, v.gf, v.ga, v.pts
from (values
  ('club-sport-gualaceo', 1, 3, 0, 1, 7, 4, 9),
  ('deportivo-azogues',   2, 2, 1, 1, 6, 3, 7),
  ('atletico-biblian',    3, 2, 1, 1, 5, 3, 7),
  ('juventud-tambo',      4, 2, 0, 2, 5, 5, 6),
  ('union-canari',        5, 1, 1, 2, 4, 6, 4),
  ('deportivo-paute',     6, 0, 1, 3, 2, 8, 1)
) as v(club, pos, w, d, l, gf, ga, pts)
join cms.clubs c on c.slug = v.club
join cms.phases ph on ph.name = 'Fase provincial';

-- Estadísticas de temporada
insert into cms.player_season_stats (person_id, season_id, team_id, appearances, starts, minutes, goals, assists, yellow_cards, red_cards)
select p.id, s.id, t.id, v.ap, v.st, v.mins, v.g, v.a, v.y, v.r
from (values
  ('andres-quizhpi',        4, 4, 360, 0, 0, 0, 0),
  ('luis-guaman',           4, 4, 360, 0, 0, 0, 0),
  ('carlos-pani',           4, 4, 345, 0, 0, 0, 1),
  ('jonathan-ochoa',        4, 4, 360, 0, 0, 1, 0),
  ('diego-calle',           4, 4, 360, 0, 1, 0, 0),
  ('bryan-zhunio',          4, 4, 352, 0, 0, 1, 0),
  ('kevin-peralta',         4, 4, 330, 0, 1, 0, 0),
  ('christian-vintimilla',  4, 4, 350, 1, 2, 0, 0),
  ('pablo-tenesaca',        3, 0,  64, 0, 0, 0, 0),
  ('jefferson-loja',        4, 3, 290, 1, 1, 0, 0),
  ('danny-cabrera',         4, 4, 360, 3, 1, 0, 0),
  ('erick-morocho',         4, 4, 300, 1, 0, 0, 0),
  ('steven-bermeo',         3, 0,  58, 0, 0, 0, 0)
) as v(slug, ap, st, mins, g, a, y, r)
join cms.people p on p.slug = v.slug
join cms.seasons s on s.name = '2026'
join cms.teams t on t.slug = 'primer-equipo';

-- ---------------------------------------------------------------------
-- Noticias
-- ---------------------------------------------------------------------
insert into cms.categories (name, slug, color, sort_order) values
  ('Institucional', 'institucional', '#1E3A8A', 1),
  ('Primer equipo', 'primer-equipo', '#B91C1C', 2),
  ('Cantera',       'cantera',       '#15803D', 3),
  ('Fichajes',      'fichajes',      '#B45309', 4),
  ('Comunicados',   'comunicados',   '#374151', 5);

insert into cms.tags (name, slug) values
  ('Crónica',       'cronica'),
  ('Convocatoria',  'convocatoria'),
  ('Inscripciones', 'inscripciones'),
  ('Renovación',    'renovacion');

insert into cms.posts (title, slug, excerpt, body, category_id, featured_image_id, related_match_id, author_id, status, published_at)
select v.title, v.slug, v.excerpt,
       jsonb_build_object('root', jsonb_build_object('children', jsonb_build_array(jsonb_build_object('type','paragraph','text', v.body)))),
       c.id, md.id, m.id, u.id, v.st::cms.content_status, v.pub::timestamptz
from (values
  ('Victoria 2-1 ante Unión Cañari en el Jorge Andrade Cantos', 'victoria-2-1-ante-union-canari',
   'Cabrera y Vintimilla le dieron los tres puntos a nuestro equipo en el debut.',
   'Nuestro equipo arrancó el torneo con triunfo ante su gente. Danny Cabrera abrió el marcador a los 23 minutos y Christian Vintimilla amplió de penal.',
   'primer-equipo', 'partido-azogues-union-canari-01.webp', 'azogues-vs-union-canari', 'redactor@example.com', 'published', '2026-10-18 23:00Z'),
  ('Goleada 3-0 frente a Deportivo Paute', 'goleada-3-0-frente-a-deportivo-paute',
   'Loja, Cabrera y Morocho firmaron la mejor actuación del torneo.',
   'Con un juego ofensivo y la tribuna llena, los Guacamayos golearon a Deportivo Paute y se acercan a la punta.',
   'primer-equipo', 'partido-azogues-paute-01.webp', 'azogues-vs-deportivo-paute', 'redactor@example.com', 'published', '2026-11-08 23:00Z'),
  ('Convocatoria para recibir a Juventud Tambo', 'convocatoria-para-recibir-a-juventud-tambo',
   'El cuerpo técnico definió la lista de 18 jugadores para la fecha 5.',
   'Fernando Ullauri convocó a 18 jugadores para el partido del domingo en el Jorge Andrade Cantos.',
   'primer-equipo', null, 'azogues-vs-juventud-tambo', 'editorjefe@example.com', 'scheduled', '2026-12-11 17:00Z'),
  ('Abiertas las inscripciones para la cantera 2027', 'abiertas-las-inscripciones-cantera-2027',
   'Sub-15 y Sub-17 reciben a nuevos talentos de Azogues y la provincia.',
   'Nuestra cantera abre sus puertas. Las familias pueden inscribir a sus hijos en las categorías Sub-15 y Sub-17.',
   'cantera', 'noticia-cantera-2027.webp', null, 'editorjefe@example.com', 'published', '2026-12-01 15:00Z'),
  ('Comunicado oficial: horarios de atención en diciembre', 'comunicado-horarios-de-atencion-diciembre',
   'La sede del club atenderá en horario especial durante las fiestas.',
   'Informamos a nuestros hinchas que la sede atenderá de lunes a viernes de 09:00 a 13:00 durante diciembre.',
   'comunicados', null, null, 'editorjefe@example.com', 'published', '2026-11-30 14:00Z'),
  ('Danny Cabrera renueva hasta 2027', 'danny-cabrera-renueva-hasta-2027',
   'El goleador del equipo seguirá vistiendo nuestra camiseta.',
   'Borrador pendiente de confirmación de la directiva.',
   'fichajes', 'jugador-danny-cabrera.webp', null, 'redactor@example.com', 'draft', null)
) as v(title, slug, excerpt, body, cat, img, match_slug, author, st, pub)
join cms.categories c on c.slug = v.cat
join cms.users u on u.email = v.author
left join cms.media md on md.filename = v.img
left join cms.matches m on m.slug = v.match_slug;

insert into cms.post_tags (post_id, tag_id)
select p.id, t.id
from (values
  ('victoria-2-1-ante-union-canari',             'cronica'),
  ('goleada-3-0-frente-a-deportivo-paute',       'cronica'),
  ('convocatoria-para-recibir-a-juventud-tambo', 'convocatoria'),
  ('abiertas-las-inscripciones-cantera-2027',    'inscripciones'),
  ('danny-cabrera-renueva-hasta-2027',           'renovacion')
) as v(post, tag)
join cms.posts p on p.slug = v.post
join cms.tags  t on t.slug = v.tag;

insert into cms.post_people (post_id, person_id)
select po.id, pe.id
from (values
  ('victoria-2-1-ante-union-canari',       'danny-cabrera'),
  ('victoria-2-1-ante-union-canari',       'christian-vintimilla'),
  ('goleada-3-0-frente-a-deportivo-paute', 'jefferson-loja'),
  ('goleada-3-0-frente-a-deportivo-paute', 'danny-cabrera'),
  ('goleada-3-0-frente-a-deportivo-paute', 'erick-morocho'),
  ('danny-cabrera-renueva-hasta-2027',     'danny-cabrera')
) as v(post, person)
join cms.posts  po on po.slug = v.post
join cms.people pe on pe.slug = v.person;

-- ---------------------------------------------------------------------
-- Multimedia
-- ---------------------------------------------------------------------
insert into cms.galleries (title, slug, event_date, cover_id, related_match_id, status, published_at)
select v.title, v.slug, v.d::date, md.id, m.id, 'published', v.pub::timestamptz
from (values
  ('Azogues 2-1 Unión Cañari', 'galeria-azogues-union-canari', '2026-10-18', 'partido-azogues-union-canari-01.webp', 'azogues-vs-union-canari',    '2026-10-19 02:00Z'),
  ('Azogues 3-0 Deportivo Paute', 'galeria-azogues-paute',     '2026-11-08', 'partido-azogues-paute-01.webp',        'azogues-vs-deportivo-paute', '2026-11-09 02:00Z')
) as v(title, slug, d, cover, match_slug, pub)
join cms.media md on md.filename = v.cover
join cms.matches m on m.slug = v.match_slug;

insert into cms.gallery_items (gallery_id, media_id, sort_order, caption)
select g.id, md.id, v.ord, v.caption
from (values
  ('galeria-azogues-union-canari', 'partido-azogues-union-canari-01.webp', 1, 'El festejo del 1-0'),
  ('galeria-azogues-union-canari', 'partido-azogues-union-canari-02.webp', 2, 'Nuestra hinchada'),
  ('galeria-azogues-paute',        'partido-azogues-paute-01.webp',        1, 'Loja abre el marcador')
) as v(gallery, file, ord, caption)
join cms.galleries g on g.slug = v.gallery
join cms.media md on md.filename = v.file;

insert into cms.videos (title, slug, youtube_id, kind, description, related_match_id, status, published_at)
select v.title, v.slug, v.yt, v.kind::cms.video_kind, v.descr, m.id, 'published', v.pub::timestamptz
from (values
  ('Resumen: Azogues 2-1 Unión Cañari', 'resumen-azogues-union-canari', 'AZGdemo0001', 'highlights',       'Los goles y las mejores jugadas.', 'azogues-vs-union-canari', '2026-10-19 15:00Z'),
  ('Rueda de prensa de Fernando Ullauri', 'rueda-prensa-ullauri-fecha-4', 'AZGdemo0002', 'press_conference', 'Análisis tras la visita a Gualaceo.', 'club-sport-gualaceo-vs-azogues', '2026-11-23 15:00Z')
) as v(title, slug, yt, kind, descr, match_slug, pub)
left join cms.matches m on m.slug = v.match_slug;

-- ---------------------------------------------------------------------
-- Formativas
-- ---------------------------------------------------------------------
insert into cms.academy_categories (team_id, name, slug, min_age, max_age, schedule, enrollment_info, contact_email, contact_phone, status)
select t.id, v.name, v.slug, v.mina, v.maxa, v.sched::jsonb,
       '{"root":{"children":[{"type":"paragraph","text":"Inscripciones abiertas de enero a febrero. Presentar cédula y autorización del representante."}]}}'::jsonb,
       'cantera@example.com', '+593 7 000 0000', 'published'
from (values
  ('sub-17', 'Sub-17', 'sub-17', 15, 17, '[{"dia":"lunes","hora":"16:00","lugar":"Complejo de entrenamiento"},{"dia":"miércoles","hora":"16:00","lugar":"Complejo de entrenamiento"},{"dia":"viernes","hora":"16:00","lugar":"Estadio Jorge Andrade Cantos"}]'),
  ('sub-15', 'Sub-15', 'sub-15', 13, 15, '[{"dia":"martes","hora":"15:30","lugar":"Complejo de entrenamiento"},{"dia":"jueves","hora":"15:30","lugar":"Complejo de entrenamiento"}]')
) as v(team, name, slug, mina, maxa, sched)
join cms.teams t on t.slug = v.team;

-- ---------------------------------------------------------------------
-- Institucional
-- ---------------------------------------------------------------------
insert into cms.timeline_events (event_date, title, description, kind, image_id, status) values
  ('2005-05-25', 'Fundación del Deportivo Azogues',
   '{"root":{"children":[{"type":"paragraph","text":"Nacen los Guacamayos en Azogues, provincia del Cañar."}]}}'::jsonb,
   'foundation', (select id from cms.media where filename = 'escudo-deportivo-azogues.svg'), 'published'),
  ('2008-09-27', 'Descenso de la Serie A',
   '{"root":{"children":[{"type":"paragraph","text":"Tras su paso por la máxima categoría, el club desciende a la Serie B."}]}}'::jsonb,
   'relegation', null, 'published'),
  ('2015-12-31', 'Descenso a Segunda Categoría',
   '{"root":{"children":[{"type":"paragraph","text":"Al cierre de la temporada 2015 el club pierde la categoría en la Serie B. Fecha exacta por validar con el archivo del club."}]}}'::jsonb,
   'relegation', null, 'draft'),
  ('2026-12-13', 'Lanzamiento del sitio web oficial',
   '{"root":{"children":[{"type":"paragraph","text":"Hito de ejemplo para probar la línea de tiempo."}]}}'::jsonb,
   'milestone', (select id from cms.media where filename = 'estadio-jorge-andrade-cantos.webp'), 'draft');

insert into cms.board_members (person_id, position, starts_on, sort_order)
select p.id, v.pos, '2025-01-01'::date, v.ord
from (values ('hernan-palacios', 'Presidente', 1), ('rosa-abad', 'Vicepresidenta', 2)) as v(slug, pos, ord)
join cms.people p on p.slug = v.slug;

insert into cms.pages (title, slug, blocks, seo_title, seo_description, status, published_at) values
  ('Misión y visión', 'club/mision-vision',
   '[{"type":"text","text":"Misión: representar a Azogues con un fútbol competitivo y formar a nuestra cantera."},{"type":"text","text":"Visión: volver a la élite del fútbol ecuatoriano con una institución sólida y cercana a su gente."}]'::jsonb,
   'Misión y visión — Deportivo Azogues', 'Lo que nos mueve como club.', 'published', '2026-03-01 12:00Z'),
  ('Instalaciones', 'club/instalaciones',
   '[{"type":"text","text":"Estadio Jorge Andrade Cantos, casa de los Guacamayos."},{"type":"map","lat":-2.7397,"lng":-78.8486,"label":"Estadio Jorge Andrade Cantos"}]'::jsonb,
   'Instalaciones — Deportivo Azogues', 'Estadio y complejo de entrenamiento.', 'published', '2026-03-01 12:00Z'),
  ('Entradas', 'aficion/entradas',
   '[{"type":"prices","items":[{"localidad":"General","precio":3.00},{"localidad":"Tribuna","precio":5.00},{"localidad":"Palco","precio":10.00}]},{"type":"text","text":"Venta en boletería del estadio desde dos horas antes del partido."}]'::jsonb,
   'Entradas — Deportivo Azogues', 'Precios, puntos de venta y normas del estadio.', 'published', '2026-03-01 12:00Z'),
  ('Política de privacidad', 'legales/privacidad',
   '[{"type":"text","text":"Texto de ejemplo. Reemplazar por la política revisada conforme a la LOPDP."}]'::jsonb,
   'Política de privacidad — Deportivo Azogues', null, 'draft', null);

-- ---------------------------------------------------------------------
-- Afición, patrocinadores y prensa
-- ---------------------------------------------------------------------
insert into cms.products (name, slug, description, reference_price, where_to_buy, sort_order, status) values
  ('Camiseta oficial local 2026', 'camiseta-local-2026', 'Camiseta oficial del primer equipo.', 35.00, 'Sede del club y boletería del estadio', 1, 'published'),
  ('Bufanda guacamaya',           'bufanda-guacamaya',   'Bufanda tejida con los colores del club.', 12.00, 'Sede del club', 2, 'published'),
  ('Gorra oficial',               'gorra-oficial',       'Gorra bordada con el escudo.', 15.00, 'Sede del club', 3, 'draft');

insert into cms.sponsors (name, tier, logo_mono_id, logo_color_id, website_url, sort_order, is_active)
values
  ('Ferretería El Guacamayo', 'principal',
   (select id from cms.media where filename = 'patrocinador-guacamayo-mono.svg'),
   (select id from cms.media where filename = 'patrocinador-guacamayo-color.svg'),
   'https://example.com/ferreteria', 1, true),
  ('Cooperativa Cañari de Ahorro', 'oficial',
   (select id from cms.media where filename = 'patrocinador-cooperativa-mono.svg'),
   (select id from cms.media where filename = 'patrocinador-cooperativa-color.svg'),
   'https://example.com/cooperativa', 2, true),
  ('Panadería La Azogueña', 'colaborador', null, null, null, 3, true),
  ('Transportes del Austro', 'colaborador', null, null, 'https://example.com/transportes', 4, false);

insert into cms.press_kits (title, description, status)
values ('Kit de prensa 2026', 'Escudo en alta resolución, fotos oficiales del plantel y ficha del club.', 'published');

insert into cms.press_kit_files (press_kit_id, media_id, sort_order)
select k.id, md.id, v.ord
from (values ('escudo-deportivo-azogues.svg', 1), ('kit-prensa-2026.zip', 2)) as v(file, ord)
join cms.media md on md.filename = v.file
join cms.press_kits k on k.title = 'Kit de prensa 2026';

insert into cms.form_submissions (kind, name, email, phone, organization, message, data, form_status, handled_by)
values
  ('contact', 'Hincha de Ejemplo', 'hincha@example.com', null, null,
   '¿Cuándo salen a la venta las camisetas 2027?', '{"area":"tienda"}'::jsonb, 'new', null),
  ('sponsorship', 'Empresa de Ejemplo', 'empresa@example.com', '+593 99 000 0000', 'Empresa Ejemplo S.A.',
   'Nos interesa el paquete de patrocinio oficial.', '{"presupuesto":"1000-3000 USD","paquete":"oficial"}'::jsonb, 'in_progress',
   (select id from cms.users where email = 'comercial@example.com')),
  ('accreditation', 'Periodista de Ejemplo', 'prensa@example.com', null, 'Radio Ejemplo',
   'Solicito acreditación para la fecha 5.', '{"medio":"radio","partido":"azogues-vs-juventud-tambo"}'::jsonb, 'new', null);

-- ---------------------------------------------------------------------
-- Globals
-- ---------------------------------------------------------------------
update cms.site_settings set
  default_seo_title   = 'Deportivo Azogues — Sitio oficial',
  default_seo_desc    = 'Noticias, partidos, plantilla y todo sobre los Guacamayos de Azogues.',
  default_og_image_id = (select id from cms.media where filename = 'estadio-jorge-andrade-cantos.webp'),
  social_links        = '{"instagram":"https://example.com/instagram","facebook":"https://example.com/facebook","tiktok":"https://example.com/tiktok","x":"https://example.com/x","youtube":"https://example.com/youtube"}'::jsonb,
  contact             = '{"general":"info@example.com","prensa":"prensa@example.com","comercial":"comercial@example.com","telefono":"+593 7 000 0000","direccion":"Azogues, Cañar, Ecuador"}'::jsonb;

update cms.navigation set
  main_menu = '[{"label":"Club","href":"/club"},{"label":"Equipo","href":"/equipo"},{"label":"Partidos","href":"/partidos"},{"label":"Noticias","href":"/noticias"},{"label":"Multimedia","href":"/multimedia"},{"label":"Cantera","href":"/cantera"},{"label":"Afición","href":"/aficion"}]'::jsonb,
  footer_menu = '[{"label":"Patrocinadores","href":"/patrocinadores"},{"label":"Sala de prensa","href":"/prensa"},{"label":"Contacto","href":"/club/contacto"},{"label":"Privacidad","href":"/legales/privacidad"}]'::jsonb,
  mobile_bar  = '[{"label":"Inicio","href":"/"},{"label":"Partidos","href":"/partidos"},{"label":"Noticias","href":"/noticias"},{"label":"Equipo","href":"/equipo"}]'::jsonb;

update cms.home set
  pinned_post_id = (select id from cms.posts where slug = 'abiertas-las-inscripciones-cantera-2027'),
  quick_links    = '[{"label":"Entradas","href":"/aficion/entradas"},{"label":"Calendario","href":"/partidos/calendario"},{"label":"Tabla","href":"/partidos/tabla"},{"label":"Tienda","href":"/aficion/tienda"}]'::jsonb;

commit;
