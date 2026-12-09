-- =====================================================================
-- Datos de ejemplo de la Entrega 4 (B. Club, G. Cantera, H. Afición,
-- I. Patrocinadores). Complementa supabase-seed.sql; se puede ejecutar
-- varias veces (on conflict).
--
-- TODO el texto es PROVISIONAL: lo debe reemplazar o validar la directiva
-- (requisitos: "no hay una fuente pública fiable" de identidad, himno, etc.).
--
-- Bloques de página admitidos por el sitio (apps/web/components/page-blocks.tsx):
--   {"type":"text","text":"..."}
--   {"type":"heading","text":"..."}
--   {"type":"list","items":["...", "..."]}
--   {"type":"map","lat":-2.73,"lng":-78.84,"label":"..."}
--   {"type":"prices","items":[{"localidad":"General","precio":3.00}]}
-- =====================================================================
begin;

insert into cms.pages (title, slug, blocks, seo_title, seo_description, status, published_at) values
  ('Identidad', 'club/identidad',
   '[{"type":"text","text":"Texto de ejemplo, pendiente de validar con la directiva."},
     {"type":"heading","text":"Escudo"},
     {"type":"text","text":"El escudo reúne los colores del club y la figura del guacamayo. La versión oficial y sus variantes (completa, simplificada y monocroma) se publicarán con el manual de marca."},
     {"type":"heading","text":"Colores"},
     {"type":"text","text":"Los colores oficiales se tomarán del escudo y del uniforme vigentes, con sus valores aprobados por la directiva."},
     {"type":"heading","text":"Apodo"},
     {"type":"text","text":"A los jugadores e hinchas se les conoce como los Guacamayos."},
     {"type":"heading","text":"Himno"},
     {"type":"text","text":"La letra y el audio del himno se publicarán cuando el club entregue la versión oficial."}]'::jsonb,
   'Identidad — Deportivo Azogues', 'Escudo, colores, apodo e himno del club.', 'published', '2026-03-01 12:00Z'),

  ('Contacto', 'club/contacto',
   '[{"type":"heading","text":"Horario de atención"},
     {"type":"list","items":["Lunes a viernes: 09:00 a 13:00 y 15:00 a 18:00","Sábados de partido: boletería desde dos horas antes"]},
     {"type":"map","lat":-2.7397,"lng":-78.8486,"label":"Estadio Jorge Andrade Cantos"}]'::jsonb,
   'Contacto — Deportivo Azogues', 'Correos por área, teléfono, dirección y horarios.', 'published', '2026-03-01 12:00Z'),

  ('Proceso formativo', 'cantera/formacion',
   '[{"type":"text","text":"Texto de ejemplo, pendiente de validar con el área formativa."},
     {"type":"heading","text":"Metodología"},
     {"type":"text","text":"Formamos futbolistas y personas: entrenamiento técnico por edades, valores de equipo y acompañamiento escolar."},
     {"type":"heading","text":"Cómo inscribirse"},
     {"type":"list","items":["Revisa la categoría que corresponde a la edad del jugador.","Acércate a la sede con la cédula del jugador y la autorización firmada del representante.","El cuerpo técnico agenda una jornada de prueba."]},
     {"type":"text","text":"Los datos de menores se tratan según la Ley Orgánica de Protección de Datos Personales: no publicamos fichas de juveniles sin autorización escrita de sus representantes."}]'::jsonb,
   'Proceso formativo — Cantera del Deportivo Azogues', 'Metodología e inscripciones de la cantera.', 'published', '2026-03-01 12:00Z'),

  ('Hinchas', 'aficion/hinchas',
   '[{"type":"text","text":"Texto de ejemplo, pendiente de validar con el club."},
     {"type":"heading","text":"Barras y peñas reconocidas"},
     {"type":"text","text":"El club publicará aquí las barras y peñas registradas y su contacto."},
     {"type":"heading","text":"Código de conducta"},
     {"type":"list","items":["Alentamos sin insultos ni discriminación.","Respetamos a la hinchada rival y al personal del estadio.","No ingresamos pirotecnia ni objetos prohibidos.","Cuidamos el estadio: es la casa de todos."]}]'::jsonb,
   'Hinchas — Deportivo Azogues', 'Barras, peñas y código de conducta de la hinchada.', 'published', '2026-03-01 12:00Z'),

  ('Patrocina al club', 'patrocinadores/patrocina',
   '[{"type":"text","text":"Asocia tu marca al equipo de Azogues y llega a la hinchada del Cañar en el estadio, en redes y en este sitio. Texto de ejemplo."},
     {"type":"heading","text":"Espacios disponibles"},
     {"type":"list","items":["Uniforme oficial (pecho, manga y espalda)","Vallas del estadio Jorge Andrade Cantos","Franja de patrocinadores en este sitio","Contenido en redes sociales del club"]},
     {"type":"heading","text":"Niveles"},
     {"type":"list","items":["Principal: máxima visibilidad en uniforme y comunicación.","Oficial: presencia en estadio, sitio y redes.","Colaborador: presencia en el sitio y en partidos seleccionados."]}]'::jsonb,
   'Patrocina al club — Deportivo Azogues', 'Espacios y niveles de patrocinio.', 'published', '2026-03-01 12:00Z')
on conflict (slug) do nothing;

-- Entradas: se completa con puntos de venta y normas del estadio.
update cms.pages set blocks =
  '[{"type":"prices","items":[{"localidad":"General","precio":3.00},{"localidad":"Tribuna","precio":5.00},{"localidad":"Palco","precio":10.00}]},
    {"type":"heading","text":"Puntos de venta"},
    {"type":"list","items":["Boletería del estadio, desde dos horas antes del partido","Sede del club, de lunes a viernes"]},
    {"type":"heading","text":"Normas del estadio"},
    {"type":"list","items":["Presenta tu entrada y tu cédula al ingresar.","No se permite el ingreso de pirotecnia, botellas de vidrio ni armas.","Los menores de 12 años ingresan acompañados de un adulto."]}]'::jsonb
where slug = 'aficion/entradas';

commit;
