-- =====================================================================
-- Datos de ejemplo de la Entrega 5: páginas legales y enlaces del pie.
-- Se puede ejecutar varias veces.
--
-- IMPORTANTE: los textos legales son una BASE DE TRABAJO, no asesoría
-- legal. Debe revisarlos el asesor legal del club (LOPDP de Ecuador)
-- antes de salir a producción.
-- =====================================================================
begin;

insert into cms.pages (title, slug, blocks, seo_title, seo_description, status, published_at) values
  ('Política de privacidad', 'legales/privacidad',
   '[{"type":"text","text":"Texto de ejemplo: debe revisarlo el asesor legal del club antes de publicarse."},
     {"type":"heading","text":"Responsable"},
     {"type":"text","text":"Deportivo Azogues, Azogues, Cañar, Ecuador. Para cualquier asunto de privacidad escribe a la dirección de contacto general que figura en este sitio."},
     {"type":"heading","text":"Qué datos tratamos"},
     {"type":"list","items":["Los que nos envías en los formularios de contacto, patrocinio y acreditación: nombre, correo, teléfono, organización y mensaje.","Estadísticas de visita anónimas y sin cookies (Plausible Analytics): página vista, país y tipo de dispositivo. No identifican a nadie."]},
     {"type":"heading","text":"Para qué los usamos"},
     {"type":"list","items":["Responder tu mensaje o solicitud.","Gestionar acreditaciones de prensa y propuestas de patrocinio.","Mejorar el sitio con estadísticas agregadas."]},
     {"type":"heading","text":"Con quién los compartimos"},
     {"type":"list","items":["Resend: envía a nuestro correo los formularios que completas.","Cloudflare Turnstile: comprueba que el formulario lo envía una persona y no un programa automático."]},
     {"type":"heading","text":"Cuánto tiempo los guardamos"},
     {"type":"text","text":"Los mensajes se conservan en el correo del club el tiempo necesario para atender la solicitud."},
     {"type":"heading","text":"Tus derechos"},
     {"type":"text","text":"Según la Ley Orgánica de Protección de Datos Personales puedes pedir acceso, rectificación, actualización, eliminación, oposición y portabilidad de tus datos escribiendo al correo de contacto general."},
     {"type":"heading","text":"Menores de edad"},
     {"type":"text","text":"No publicamos datos de jugadores menores de la cantera sin autorización escrita de sus representantes."}]'::jsonb,
   'Política de privacidad — Deportivo Azogues', 'Cómo trata el club los datos personales.', 'published', '2026-12-09 12:00Z'),

  ('Términos de uso', 'legales/terminos',
   '[{"type":"text","text":"Texto de ejemplo: debe revisarlo el asesor legal del club antes de publicarse."},
     {"type":"heading","text":"Uso del sitio"},
     {"type":"text","text":"Este es el sitio oficial del Deportivo Azogues. Su contenido es informativo y puede cambiar sin aviso."},
     {"type":"heading","text":"Propiedad intelectual"},
     {"type":"text","text":"El escudo, los textos, las fotos y los videos son del club o de sus autores. Para usarlos con fines periodísticos, solicita el kit de prensa en la Sala de prensa."},
     {"type":"heading","text":"Enlaces externos"},
     {"type":"text","text":"Los enlaces a otros sitios (patrocinadores, redes sociales, venta de entradas) son de responsabilidad de sus titulares."}]'::jsonb,
   'Términos de uso — Deportivo Azogues', 'Condiciones de uso del sitio oficial.', 'published', '2026-12-09 12:00Z'),

  ('Cookies', 'legales/cookies',
   '[{"type":"text","text":"Texto de ejemplo: debe revisarlo el asesor legal del club antes de publicarse."},
     {"type":"text","text":"Este sitio no usa cookies propias ni de publicidad. Por eso no te mostramos un aviso de cookies."},
     {"type":"list","items":["Estadísticas: Plausible Analytics, que no usa cookies ni guarda datos personales.","Videos: el reproductor de YouTube solo se carga si pulsas reproducir, desde youtube-nocookie.com.","Formularios: Cloudflare Turnstile puede usar datos técnicos del navegador solo para distinguir personas de programas automáticos."]}]'::jsonb,
   'Cookies — Deportivo Azogues', 'Qué cookies usa el sitio (ninguna propia).', 'published', '2026-12-09 12:00Z')
on conflict (slug) do update set
  title = excluded.title, blocks = excluded.blocks, seo_title = excluded.seo_title,
  seo_description = excluded.seo_description, status = excluded.status, published_at = excluded.published_at;

update cms.navigation set footer_menu =
  '[{"href":"/patrocinadores","label":"Patrocinadores"},{"href":"/prensa","label":"Sala de prensa"},{"href":"/club/contacto","label":"Contacto"},{"href":"/legales/privacidad","label":"Privacidad"},{"href":"/legales/terminos","label":"Términos de uso"},{"href":"/legales/cookies","label":"Cookies"}]'::jsonb;

commit;
