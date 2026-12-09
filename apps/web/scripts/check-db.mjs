#!/usr/bin/env node
// Diagnóstico de la conexión del sitio con Supabase.
// Uso: pnpm --filter @azogues/web db:check   (lee apps/web/.env.local)
//
// Comprueba, con la misma DATABASE_URL que usa el sitio:
//   1. que conecta y con qué rol,
//   2. que la sesión es de solo lectura,
//   3. que se leen todas las tablas que usa el sitio,
//   4. que las reglas de privacidad se cumplen (borradores ocultos, menores sin
//      fecha de nacimiento, tablas internas inaccesibles).
// Nunca imprime la contraseña.

import postgres from "postgres";

const url = process.env.DATABASE_URL;
const ok = (msg) => console.log(`  ✔ ${msg}`);
const bad = (msg) => console.log(`  ✘ ${msg}`);
let failures = 0;
const fail = (msg) => {
  failures += 1;
  bad(msg);
};

if (!url) {
  console.log("DATABASE_URL está vacía: el sitio usará los datos de ejemplo (assets/seed/cms.json).");
  console.log("Para conectar con Supabase, sigue el README, sección «Conectar con Supabase».");
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(url);
} catch {
  console.log("DATABASE_URL no es una URL válida. Si la contraseña tiene símbolos (@ : / # ?), codifícalos o usa una contraseña hexadecimal.");
  process.exit(1);
}
console.log(`Conectando a ${parsed.hostname}:${parsed.port || 5432} como ${decodeURIComponent(parsed.username)} …\n`);

const local = ["localhost", "127.0.0.1"].includes(parsed.hostname);
const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 10, ssl: local ? false : "require", onnotice: () => {} });

const HINTS = [
  [/password authentication failed/i, "Contraseña incorrecta, o aún no se definió: ejecuta el «alter role web_lector with password …» del README."],
  [/tenant or user not found|Tenant or user/i, "El usuario debe ser web_lector.<ref-del-proyecto> y el host el del Session pooler de tu proyecto (Connect → Session pooler)."],
  [/ENOTFOUND|EAI_AGAIN/i, "No se resuelve el host. Revisa que copiaste el host del pooler sin errores y que hay conexión a internet."],
  [/ETIMEDOUT|ECONNREFUSED|timeout/i, "No responde el servidor. Usa el Session pooler (puerto 5432); la conexión directa db.<ref>.supabase.co es solo IPv6."],
];

try {
  const [who] = await sql`select current_user as rol, current_setting('default_transaction_read_only') as solo_lectura, version() as version`;
  ok(`Conectado como «${who.rol}» (${who.version.split(" ").slice(0, 2).join(" ")})`);
  if (who.rol !== "web_lector") fail(`El sitio debería conectarse como web_lector, no como ${who.rol}.`);
  if (who.solo_lectura === "on") ok("La sesión es de solo lectura");
  else fail("La sesión NO es de solo lectura (default_transaction_read_only debería ser on).");

  console.log("\nTablas que lee el sitio:");
  const tables = [
    "site_settings", "navigation", "home", "seasons", "teams", "clubs", "people_public", "squad_memberships",
    "player_season_stats", "competitions", "phases", "matches", "match_events", "lineups", "standings",
    "categories", "tags", "posts", "post_tags", "post_people",
    "pages", "galleries", "gallery_items", "videos", "timeline_events", "academy_categories",
    "products", "sponsors", "board_members", "press_kits", "press_kit_files",
  ];
  for (const t of tables) {
    try {
      const [{ n }] = await sql`select count(*)::int as n from ${sql("cms." + t)}`;
      ok(`cms.${t.padEnd(20)} ${String(n).padStart(4)} filas`);
    } catch (e) {
      fail(`cms.${t}: ${e.message}`);
    }
  }
  try {
    const [{ n }] = await sql`select count(*)::int as n from cms.media where mime_type like 'image/%'`;
    ok(`cms.${"media (imágenes)".padEnd(20)} ${String(n).padStart(4)} filas`);
  } catch (e) {
    fail(`cms.media: ${e.message}`);
  }

  console.log("\nPrivacidad y visibilidad:");
  const [{ hidden }] = await sql`select count(*)::int as hidden from cms.posts where not (status in ('published','scheduled') and published_at <= now())`;
  if (hidden === 0) ok("No se ve ninguna noticia en borrador ni programada a futuro");
  else fail(`Se ven ${hidden} noticias no publicadas`);

  const [{ minors }] = await sql`select count(*)::int as minors from cms.people_public where is_minor and birth_date is not null`;
  if (minors === 0) ok("Ningún menor expone su fecha de nacimiento");
  else fail(`${minors} menores muestran fecha de nacimiento`);

  const hiddenRows = [
    ["páginas en borrador", sql`select count(*)::int as n from cms.pages where status <> 'published'`],
    ["hitos de historia en borrador", sql`select count(*)::int as n from cms.timeline_events where status <> 'published'`],
    ["productos en borrador", sql`select count(*)::int as n from cms.products where status <> 'published'`],
    ["patrocinadores inactivos", sql`select count(*)::int as n from cms.sponsors where not is_active`],
    ["kits de prensa en borrador", sql`select count(*)::int as n from cms.press_kits where status <> 'published'`],
    // Documentos que no son imagen ni parte de un kit publicado (p. ej. autorizaciones de menores).
    ["documentos privados", sql`select count(*)::int as n from cms.media where mime_type not like 'image/%' and id not in (select media_id from cms.press_kit_files)`],
  ];
  for (const [label, query] of hiddenRows) {
    try {
      const [{ n }] = await query;
      if (n === 0) ok(`No se ven ${label}`);
      else fail(`Se ven ${n} ${label}`);
    } catch (e) {
      fail(`${label}: ${e.message}`);
    }
  }

  for (const t of ["people", "users", "form_submissions"]) {
    try {
      await sql`select 1 from ${sql("cms." + t)} limit 1`;
      fail(`cms.${t} es legible y no debería serlo`);
    } catch {
      ok(`cms.${t} está bloqueada`);
    }
  }
  try {
    await sql`update cms.tags set name = name where false`;
    fail("Se pudo ejecutar un UPDATE: el rol no es de solo lectura");
  } catch {
    ok("Escribir está bloqueado");
  }
} catch (e) {
  fail(`No se pudo conectar: ${e.message}`);
  const hint = HINTS.find(([re]) => re.test(`${e.message} ${e.code ?? ""}`));
  if (hint) console.log(`\n  Pista: ${hint[1]}`);
} finally {
  await sql.end({ timeout: 5 });
}

console.log(failures === 0 ? "\nTodo correcto: el sitio puede leer Supabase." : `\n${failures} comprobación(es) fallaron.`);
process.exit(failures === 0 ? 0 : 1);
