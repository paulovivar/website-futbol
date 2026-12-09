# Plan de ejecución y stack técnico — Sitio web oficial del Deportivo Azogues

Dec 7, 2026 · Complemento de [DeportivoAzogues-requisitos.md](DeportivoAzogues-requisitos.md)

## 1. Resumen

El documento de requisitos define **qué** se construye: los módulos A–J, el sitemap, las fases F0–F4 y las versiones V2–V4. Este documento fija **con qué** se construye y **en qué orden, semana a semana**, para un equipo de 2 desarrolladores full-stack (Dev 1 y Dev 2) y 1 diseñador UX/UI a tiempo parcial.

Decisiones centrales:

- **Payload CMS 3** como CMS headless, sobre **Supabase Postgres**, en `apps/cms`.
- **Next.js (App Router) + React** para el sitio público, en `apps/web`, con páginas regeneradas al publicar.
- **Monorepo pnpm + Turborepo**, todo en TypeScript.
- **VPS con Docker Compose detrás de Cloudflare** (opción B del documento de requisitos) como recomendación por costo. La confirmación sigue pendiente del club.
- MVP en **12 semanas**, con puertas de aprobación al cierre de diseño (S5), de módulos (S10) y antes del lanzamiento (S12).

Todo lo que este documento no cambia sigue rigiéndose por el documento de requisitos: estructura de carpetas, roles, reglas de negocio y criterios de cierre del MVP.

---

## 2. Stack técnico

### 2.1 Tabla de decisiones

| Capa | Tecnología | Por qué |
| --- | --- | --- |
| Lenguaje | TypeScript en modo `strict` en todo el repositorio | Un solo lenguaje para web, CMS y el futuro `commerce-api` |
| Runtime | Node.js LTS vigente al iniciar F2 | Soporte largo y compatibilidad con Next.js y Payload |
| Monorepo | pnpm workspaces + Turborepo | Caché de builds y tareas por paquete; encaja con `apps/` + `packages/` |
| Frontend | Next.js (App Router), React 19, Server Components | SSR, ISR y metadatos por página; tolera los picos del día de partido |
| Estilos | Tailwind CSS v4 con tokens de diseño en `packages/ui` | Tokens de marca en un solo lugar; CSS mínimo por página |
| Componentes accesibles | Radix UI (primitivas sin estilo) solo donde haga falta: menú lateral, diálogos, pestañas | Foco y teclado resueltos sin cargar una librería visual completa |
| Fuentes | 2 familias autoalojadas con `next/font` (condensada para titulares y sans serif para el cuerpo) | Requisito de rendimiento y de un máximo de 2 familias |
| CMS | **Payload CMS 3** | Ver 2.2 |
| Base de datos | Supabase Postgres, plan Pro en producción | Decisión ya tomada en los requisitos |
| ORM y migraciones | Adaptador `@payloadcms/db-postgres` (Drizzle) con migraciones versionadas en `apps/cms/migrations` | Esquema reproducible; nada de `push` automático en staging ni en producción |
| Imágenes | Uploads de Payload en un volumen Docker; `sharp` genera tamaños en WebP y AVIF; Cloudflare las sirve y cachea | Requisito de imágenes; el adaptador de almacenamiento permite pasar a R2 o S3 sin tocar contenido |
| Video | Inserción de YouTube con fachada ligera (miniatura y carga del reproductor al hacer clic) | Evita cargar unos 500 KB de JavaScript de YouTube por página |
| Validación | Zod en `packages/validation` | Mismos esquemas en formularios, endpoints y pruebas |
| Formularios | Endpoints propios de Payload + Cloudflare Turnstile + Resend para el correo | `apps/web` nunca escribe en la BD; protección anti-bots sin CAPTCHA molesto |
| Búsqueda | `@payloadcms/plugin-search` (colección indexada de noticias, jugadores y partidos) | Búsqueda global del MVP sin otro servicio |
| Analítica | Plausible + Google Search Console | Script de menos de 1 KB, sin cookies; simplifica la LOPDP y el aviso de cookies |
| Mapas | Imagen estática de OpenStreetMap con enlace "Abrir en Google Maps" | No carga un mapa interactivo pesado en móvil |
| Errores | Sentry (capa gratuita) en web y CMS | Errores de producción visibles para el equipo |
| Disponibilidad | Monitor externo (Better Stack o Uptime Kuma) + alerta de disco al 80 % | Una sola instancia con medios en disco local |
| Pruebas | Vitest (unitarias), Playwright (e2e), `@axe-core/playwright` (accesibilidad), Lighthouse CI (presupuestos) | Cubre WCAG 2.2 AA y Core Web Vitals como puertas de CI |
| Calidad de código | ESLint, Prettier, `tsc --noEmit`, Renovate para dependencias | Configuración en `packages/config` |
| CI/CD | GitHub Actions → imágenes Docker en GHCR → despliegue por SSH con `docker compose pull && up -d` | Staging automático desde `main`; producción por etiqueta `vX.Y.Z` |
| Proxy y TLS | Caddy en el VPS (TLS automático) detrás de Cloudflare (proxy, CDN, WAF) | HTTPS, HSTS y caché de borde sin configuración manual de certificados |
| Seguridad del panel | `admin.<dominio>` protegido con Cloudflare Access (código por correo o cuenta de Google como segundo factor) + bloqueo de intentos de Payload (`maxLoginAttempts`, `lockTime`) | Payload no trae 2FA nativo; Access es gratuito hasta 50 usuarios |
| Respaldos | Copias diarias de Supabase (Pro) + `pg_dump` semanal cifrado a Cloudflare R2 + `restic` diario de la carpeta de medios a R2 o Backblaze B2 | Requisito de exportación fuera de Supabase y de medios fuera del servidor |

### 2.2 Por qué Payload y no Strapi

| Criterio | Payload 3 | Strapi 5 |
| --- | --- | --- |
| Modelo de datos | Definido como código TypeScript, revisable en PR | Constructor visual que genera archivos; la parte que se toca en el panel se versiona peor |
| Tipos para el frontend | Genera `payload-types.ts`, que se comparten vía `packages/domain` | Requiere generación aparte |
| Borradores, versiones y publicación programada | Nativo por colección | Nativo, con menos control por campo |
| Permisos | Funciones de acceso por colección y por campo (p. ej., "el redactor solo edita sus noticias") | Roles por acción; las reglas por registro necesitan código adicional |
| Migraciones Postgres | Archivos versionados | Sincronización automática del esquema |
| Vista previa en vivo | Nativa contra la URL de staging o producción | Requiere configuración extra |

El riesgo aceptado es la dependencia de un framework de terceros. Se mitiga fijando versiones, con Renovate y con una actualización mayor planificada por año como máximo.

### 2.3 Detalles de Supabase que se configuran en F2

- **Esquema propio.** Las tablas del CMS van en el esquema `cms` (opción `schemaName` del adaptador), que **no** se agrega a los esquemas expuestos por la Data API de Supabase. Por defecto, la API REST de Supabase expone `public`: dejar ahí las tablas del CMS las haría consultables con la clave anónima.
- **Conexión.** El CMS es un servidor de larga duración y conviene un pool propio. Se usa el pooler en *modo sesión* o la conexión directa si el VPS tiene IPv6, porque la conexión directa de Supabase es solo IPv6 salvo que se pague el complemento IPv4. Las migraciones se ejecutan siempre con conexión de sesión.
- **Proyectos.** Uno para staging (plan gratuito, aceptando la pausa por inactividad o reactivándolo antes de cada revisión) y otro para producción (Pro).
- **Región.** La más cercana a Ecuador disponible (p. ej., `us-east`), que coincida con la región del VPS para que la latencia entre el CMS y la BD sea mínima.

### 2.4 Versiones

Las versiones exactas (Node, Next.js, Payload, Tailwind) se fijan en la S3, al crear el repositorio, con la última estable de cada una. Se registran en `docs/architecture/ADR-001-stack.md` y en `package.json` con `engines` y `packageManager`.

---

## 3. Arquitectura de despliegue y flujo de publicación

### 3.1 Componentes (opción B recomendada)

```
Visitante ──► Cloudflare (DNS, CDN, WAF, caché HTML e imágenes)
                 │
                 ├── www.<dominio>   ──► VPS · Caddy ──► contenedor web (Next.js standalone)
                 │                                            │ lee API de contenido (red interna)
                 └── admin.<dominio> ──► Cloudflare Access ──► VPS · Caddy ──► contenedor cms (Payload)
                                                                                  │        │
                                                                     volumen /media    Supabase Postgres (esquema cms)
```

- **VPS:** 2 vCPU, 4 GB de RAM y 80 GB de disco como mínimo (Hetzner, DigitalOcean o similar). Docker Compose con tres servicios: `caddy`, `web` y `cms`.
- **Red:** `web` consulta a `cms` por la red interna de Docker. La API de contenido nunca se expone al público salvo `/media/*` (a través de Cloudflare) y los endpoints de formularios.
- **Opción A (alternativa):** `web` en una plataforma gestionada (p. ej., Vercel Pro). Simplifica el despliegue del frontend, pero suma unos 20 USD al mes y obliga a exponer la API de contenido a Internet con un token de solo lectura.

### 3.2 Flujo de publicación

1. Un redactor publica o actualiza una noticia en `admin.<dominio>`.
2. El hook `afterChange` de Payload (en `apps/cms/hooks`) calcula las etiquetas y URLs afectadas. Por ejemplo, publicar una noticia afecta a `noticia:<id>`, `noticias:listado`, `home` y a los jugadores etiquetados.
3. El CMS llama a `POST /api/revalidate` de `apps/web` con un secreto compartido y la lista de etiquetas y URLs.
4. `apps/web` ejecuta `revalidateTag` por cada etiqueta, y luego el CMS purga esas URLs en Cloudflare por API.
5. La siguiente visita regenera la página y Cloudflare la vuelve a cachear. Tiempo objetivo entre "Publicar" y verlo en el sitio: **menos de 30 s**.

La publicación programada usa la cola de trabajos de Payload, que ejecuta la misma cadena de hooks a la hora indicada.

### 3.3 Caché

| Recurso | Caché en Cloudflare | Invalidación |
| --- | --- | --- |
| HTML de páginas | Sí, con `s-maxage` largo + revalidación en segundo plano | Purga por URL al publicar |
| Imágenes `/media/*` | Sí, 1 año e inmutables (nombre con hash) | No hace falta: cada versión cambia de nombre |
| JS y CSS de Next | Sí, 1 año e inmutables | Cambia con cada build |
| `/api/*`, `admin.*` | No | — |

---

## 4. Modelo de datos (colecciones de Payload)

Las colecciones se agrupan por módulo en `apps/cms/collections/<modulo>/`. Las entidades del núcleo, compartidas por todos los módulos, se marcan con ★.

| Colección | Módulo | Campos clave | Notas |
| --- | --- | --- | --- |
| `people` ★ | C, G, B | nombre, slug, foto, fecha de nacimiento, nacionalidad, biografía, `isMinor`, `consentDocument` | Una persona, muchos roles en el tiempo |
| `seasons` ★ | D, C | nombre (2027), fechas, `isCurrent` | |
| `teams` ★ | C, G | nombre (Primer equipo, Sub-17…), tipo (primer equipo o formativa) | Equipos propios |
| `squadMemberships` ★ | C, G | persona, equipo, temporada, rol (jugador, DT, médico…), posición, dorsal | El dorsal pertenece a la temporada, no al jugador |
| `clubs` ★ | D | nombre, escudo, ciudad, estadio | Rivales y el propio club |
| `competitions` ★ | D | nombre, slug, categoría, reglamento (rich text) | |
| `phases` | D | competición, temporada, nombre, formato | |
| `matches` ★ | D | fase, local, visitante, fecha y hora (con zona horaria), estadio, estado, marcador, previa, crónica, galería, video, convocatoria | URL `/partidos/[temporada]/[slug]` |
| `matchEvents` | D | partido, minuto, tipo (gol, amarilla, roja, cambio), persona | En el MVP solo goles y tarjetas |
| `lineups` | D | partido, persona, titular o suplente, dorsal | |
| `standings` | D | fase, club, PJ, G, E, P, GF, GC, Pts, orden | Carga manual en el MVP; DG calculada |
| `playerSeasonStats` | C | persona, temporada, partidos, minutos, goles, tarjetas | Manual en el MVP; en V2 se calcula desde `matchEvents` |
| `posts` ★ | E | título, slug, categoría, etiquetas, imagen destacada, cuerpo, personas relacionadas, partido relacionado, autor, `publishedAt`, estado | Borradores y publicación programada |
| `categories`, `tags` | E | nombre, slug, color | Institucional, Primer equipo, Cantera, Fichajes, Comunicados |
| `media` ★ | Todos | archivo, `alt` obligatorio, crédito del fotógrafo, tamaños | Tamaños: 400, 800, 1200 y 1920 px en WebP y AVIF |
| `galleries` | F | título, fecha, imágenes, partido relacionado | |
| `videos` | F | título, YouTube ID, tipo (resumen, entrevista, rueda de prensa), partido relacionado | |
| `academyCategories` | G | nombre, edades, entrenadores, horarios, contacto de inscripción | |
| `timelineEvents` | B | fecha, título, descripción, imagen, tipo (ascenso, descenso, hito) | Línea de tiempo 2005–hoy |
| `boardMembers` | B | persona, cargo, orden | Directiva |
| `pages` | B, H, legales | título, slug, bloques de contenido | Misión, instalaciones, entradas, hinchas, legales… |
| `products` | H | nombre, foto, precio de referencia, punto de venta | Catálogo sin compra |
| `sponsors` | I | nombre, logo (monocromo y color), nivel, URL, orden | |
| `pressKits` | Prensa | título, archivos descargables | Sala de prensa |
| `formSubmissions` | B, I, Prensa | tipo (contacto, patrocinio, acreditación), datos, estado | Solo lectura para el rol correspondiente |
| `users` | J | nombre, correo, rol | Autenticación del panel |
| `search` | Global | generada por el plugin de búsqueda | |

**Globals:** `siteSettings` (redes, datos de contacto, metadatos SEO por defecto), `navigation` (menú principal, pie y barra móvil) y `home` (noticia destacada fijada, accesos rápidos).

**Reglas que se implementan como validaciones o hooks:**

- Una persona con `isMinor = true` no se publica sin `consentDocument`, y su fecha de nacimiento nunca se envía a la API pública. Esto cumple la LOPDP.
- No se permiten dos `squadMemberships` con el mismo dorsal en el mismo equipo y temporada.
- No se puede publicar ningún `media` sin `alt`.
- Todo documento publicable tiene `_status` (borrador o publicado), `publishedAt` y `archived`.

---

## 5. Roles y permisos

C = crear · E = editar · P = publicar · B = borrar · L = solo lectura · — = sin acceso.

| Colección | Administrador | Editor jefe | Redactor | Fotógrafo | Gestor deportivo | Comercial |
| --- | --- | --- | --- | --- | --- | --- |
| `posts`, `categories`, `tags` | CEPB | CEPB | CEP (solo las suyas) | L | L | — |
| `media`, `galleries`, `videos` | CEPB | CEPB | CEP | CEP | CE | C (logos) |
| `people`, `squadMemberships`, `playerSeasonStats` | CEPB | L | L | L | CEPB | — |
| `matches`, `matchEvents`, `lineups`, `standings`, `competitions`, `phases`, `seasons`, `clubs` | CEPB | E (crónica y previa) | E (crónica y previa) | L | CEPB | — |
| `academyCategories` | CEPB | CEP | L | L | CEPB | — |
| `pages`, `timelineEvents`, `boardMembers`, `pressKits`, `products` | CEPB | CEPB | L | L | — | E (`products`) |
| `sponsors` | CEPB | L | — | — | — | CEPB |
| `formSubmissions` | L | L (contacto, prensa) | — | — | — | L (patrocinio) |
| Globals | E | E (`home`) | — | — | — | — |
| `users` | CEPB | — | — | — | — | — |

En el MVP no hay flujo de aprobación: el Redactor publica directamente, porque así lo exige el objetivo de publicar en menos de 10 minutos. Payload registra quién publicó qué en el historial de versiones. El flujo de aprobación editorial queda para después del MVP.

---

## 6. Plan de ejecución semana a semana

La duración total y las fases son las del documento de requisitos. Las tareas técnicas tempranas (S1–S2) son pruebas de concepto que reducen riesgo sin adelantarse al diseño.

| Semana | Fase | UX / Diseño | Dev 1 | Dev 2 | Puerta o entregable |
| --- | --- | --- | --- | --- | --- |
| **S1** | F0 | Entrevistas con directiva, prensa y área deportiva; inventario de contenido | Taller de descubrimiento; matriz de roles | Inventario técnico: dominio, cuentas (GitHub, Cloudflare, Supabase, Resend, Plausible) | Lista de decisiones pendientes del club enviada |
| **S2** | F0 → F1 | Manual de marca digital (colores HEX validados, contraste AA, tipografías); arquitectura de información | Prueba de concepto: Payload 3 + Supabase (esquema `cms`, migración, upload con `sharp`) | Prueba de concepto: Next.js + revalidación por webhook + purga de Cloudflare | **Requisitos firmados y manual de marca aprobado**; ADR-001 (stack) y ADR-002 (hosting) |
| **S3** | F1 + F2 | Wireframes móviles de Inicio, Plantilla, Partido y Noticia | Monorepo (pnpm, Turborepo, `packages/config`), ESLint, Prettier, TS; colecciones del núcleo ★ | VPS, Docker Compose, Caddy, Cloudflare; proyectos de Supabase (staging y producción) | Repositorio y entorno local listos |
| **S4** | F1 + F2 | Wireframes de escritorio y del resto de páginas; prototipo navegable | Colecciones restantes, validaciones de negocio, roles y acceso (sección 5) | CI (lint, tipos, pruebas) y CD a staging; Sentry; respaldos (`pg_dump`, `restic`) con restauración probada | **Staging operativo con panel y roles** |
| **S5** | F1 + F2 → F3 | Pruebas del prototipo con 5–8 hinchas; diseño final; tokens en `packages/ui` | Hooks de revalidación y purga; plugin de búsqueda; seed de desarrollo en `assets/seed` | `packages/ui`: tokens, tipografía, botón, etiqueta, tarjeta base; layout, cabecera, menú, pie y barra móvil | **Diseño final aprobado**; modelo de datos documentado en `docs/content-model` |
| **S6** | F3 | Soporte a desarrollo; diseño de estados vacíos y errores | **E. Noticias:** listado con filtros, detalle, comunicados, compartir, relacionadas | **C. Primer equipo:** plantilla por posición y temporada, ficha de jugador, cuerpo técnico y médico | Revisión del club: Noticias y Equipo |
| **S7** | F3 | Diseño de la galería y del visor | **D. Partidos:** calendario, resultados, detalle (alineación, goles, crónica, galería, video) | **D. Tabla** de posiciones (compacta y completa), competiciones; **C.** estadísticas de temporada | Revisión del club: Partidos |
| **S8** | F3 | Ajustes visuales de la portada | **A. Portada:** tarjeta de próximo partido con cuenta regresiva, último resultado, noticias, mini tabla, galería, patrocinadores | Búsqueda global; **F. Multimedia:** galerías y videos con fachada de YouTube | Revisión del club: Portada |
| **S9** | F3 + F4 | Guía editorial visual (cómo se ve cada tipo de contenido) | **B. Institucional:** historia (línea de tiempo), identidad, misión, directiva, instalaciones, contacto | **G. Cantera**, **H. Afición** (entradas, hinchas, catálogo, redes), **I. Patrocinadores** | El club empieza a cargar la plantilla y el calendario en staging |
| **S10** | F3 + F4 | Revisión de accesibilidad visual (contraste, foco) | Formularios (contacto, patrocinio, acreditación) con Turnstile y Resend; sala de prensa; legales | SEO: metadatos, Open Graph, JSON-LD (SportsTeam, Person, SportsEvent, NewsArticle), sitemap, robots, canonical; Plausible | **Todos los módulos en staging (cierre de F3)**; manual de uso del panel en `docs/editorial-guide` |
| **S11** | F4 | Revisión en dispositivos reales (Android de gama media) | Pruebas e2e y de accesibilidad; corrección de errores; pruebas de seguridad (cabeceras, permisos por rol, formularios) | Pruebas de rendimiento y carga (simulación de un pico 50×); Lighthouse CI; afinado de caché | Capacitación del equipo de prensa (2 sesiones); el club carga 15–20 noticias e historia |
| **S12** | F4 | Material gráfico para el lanzamiento en redes | Lista de verificación previa; migración de la BD de producción; redirecciones del dominio anterior si existe | Cambio de DNS, verificación en Search Console, monitorización; runbooks en `docs/runbooks` | **Sitio en producción**; informe de pruebas; plan de soporte del primer mes |
| S13–S16 | Soporte | — | Soporte de guardia en días de partido; corrección de incidencias | Ajustes por analítica y Search Console | **Cierre del MVP:** el club publica 2 partidos completos sin ayuda |

**Ruta crítica:** manual de marca (S2) → diseño final (S5) → módulos E, C y D (S6–S7) → portada (S8) → carga de contenido y sesión de fotos (antes de S11). Si la sesión de fotos del plantel no ocurre antes de S10, se lanza con fotos de respaldo y se reemplazan después, sin mover la fecha.

---

## 7. Backlog del MVP por módulo y criterios de aceptación

| Módulo | Historia principal | Criterio de aceptación |
| --- | --- | --- |
| A. Portal | Como hincha, veo el próximo partido y el último resultado al abrir el sitio | Tarjeta visible sin desplazarse en móvil de 360 px; hora en formato 24 h con zona horaria; LCP < 2,5 s |
| B. Institucional | Como hincha, recorro la historia del club por etapas | Línea de tiempo 2005–hoy navegable con teclado; cada hito con fecha |
| C. Primer equipo | Como periodista, consulto la plantilla vigente con dorsales | Plantilla agrupada por posición; filtro por temporada; ficha con estadísticas y noticias relacionadas |
| D. Partidos | Como hincha, veo el resultado, los goleadores y la crónica el mismo día | El Gestor deportivo carga el resultado en menos de 3 min; la tabla resalta al Deportivo Azogues; tabla con desplazamiento horizontal y columna fija en móvil |
| E. Noticias | Como redactor, publico una noticia con fotos en menos de 10 min | Medido en la capacitación con un redactor real; la noticia aparece en el sitio en menos de 30 s |
| F. Multimedia | Como hincha, veo galerías y videos del partido | Visor con gestos de deslizar; crédito del fotógrafo; YouTube carga solo al hacer clic |
| G. Cantera | Como familia, sé horarios y cómo inscribir a mi hijo | Categoría con horarios y contacto; ningún dato de menores sin consentimiento |
| H. Afición | Como hincha, sé dónde y a qué precio comprar entradas | Precios, puntos de venta, mapa estático y normas del estadio |
| I. Patrocinadores | Como empresa, envío una solicitud de patrocinio | El formulario llega por correo al rol Comercial y queda en `formSubmissions`; Turnstile activo |
| J. Administración | Como administrador, gestiono usuarios y permisos | Cada rol ve solo lo de la sección 5; acceso protegido por Cloudflare Access |
| Transversal | Como usuario de teclado o lector de pantalla, navego todo el sitio | axe sin errores críticos; enlace "saltar al contenido"; foco visible |

---

## 8. Definición de "terminado" y puertas de calidad

Una tarea está terminada cuando cumple todo lo siguiente:

- Código revisado en un PR por la otra persona del equipo y fusionado en `main`.
- Desplegado en staging y revisado contra el diseño en móvil y en escritorio.
- Pruebas unitarias para la lógica de negocio (validaciones, cálculo de etiquetas de revalidación, estadísticas).
- Página nueva cubierta por al menos un recorrido e2e y un análisis de axe.
- Sin errores de tipos ni de lint.

**Puertas automáticas en CI (bloquean la fusión):**

| Puerta | Umbral |
| --- | --- |
| `tsc`, ESLint, Prettier | 0 errores |
| Vitest | Todas las pruebas pasan |
| Playwright + axe | 0 violaciones *serious* o *critical* |
| Lighthouse CI (móvil, páginas clave) | Rendimiento ≥ 90, Accesibilidad ≥ 95, SEO ≥ 95 |
| Presupuesto de peso | Portada < 1 MB en la primera carga; JS de la portada < 150 KB comprimido |
| Migraciones | Toda modificación de colección incluye su migración generada |

---

## 9. Entornos, configuración y convenciones

### 9.1 Entornos

| Entorno | Dónde | BD | Despliegue |
| --- | --- | --- | --- |
| Local | Docker Compose en la máquina del desarrollador | Postgres local en contenedor | Manual |
| Staging | VPS (mismo servidor, otro stack de Compose, o un VPS pequeño aparte) | Proyecto Supabase de staging | Automático en cada fusión a `main` |
| Producción | VPS | Proyecto Supabase Pro | Etiqueta `vX.Y.Z` con aprobación manual en GitHub Environments |

### 9.2 Variables de entorno (solo nombres; los valores van en GitHub Secrets y en el `.env` del servidor)

- **cms:** `DATABASE_URI`, `PAYLOAD_SECRET`, `PAYLOAD_PUBLIC_SERVER_URL`, `WEB_REVALIDATE_URL`, `REVALIDATE_SECRET`, `CLOUDFLARE_ZONE_ID`, `CLOUDFLARE_API_TOKEN`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `SENTRY_DSN`
- **web:** `CMS_INTERNAL_URL`, `NEXT_PUBLIC_SITE_URL`, `REVALIDATE_SECRET`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, `SENTRY_DSN`
- **respaldos:** `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `RESTIC_PASSWORD`

Los archivos de ejemplo sin valores viven en `infra/environments/*.env.example`.

### 9.3 Convenciones

- **Ramas:** `main` protegida; ramas cortas `feat/…`, `fix/…`; fusión con *squash*.
- **Commits:** Conventional Commits (`feat(news): …`).
- **Decisiones:** ADR en `docs/architecture/` para todo cambio de stack o de modelo de datos.
- **Código por módulo:** `apps/web/modules/<modulo>` y `apps/cms/collections/<modulo>`, como en la estructura del documento de requisitos.

---

## 10. Costos mensuales estimados (MVP en producción)

| Concepto | USD al mes |
| --- | --- |
| Supabase Pro (producción) | 25 |
| VPS (2 vCPU, 4 GB) | 10–25 |
| Cloudflare (CDN, DNS, WAF, Access hasta 50 usuarios, Turnstile) | 0 |
| Cloudflare R2 o Backblaze B2 (respaldos, < 50 GB) | 1–3 |
| Plausible | 9–14 |
| Resend (capa gratuita, 3.000 correos al mes) | 0 |
| Sentry (capa gratuita) | 0 |
| Dominio (.com o .ec, prorrateado) | 1–5 |
| **Total** | **≈ 46–72** |

Con la opción A (frontend en Vercel Pro) se suman unos 20 USD al mes.

---

## 11. Riesgos técnicos y mitigaciones

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Disco del VPS lleno por las fotos | El CMS no acepta uploads el día de partido | Alerta al 80 %; tamaño máximo de subida de 15 MB; ADR listo para pasar a R2 con el adaptador de almacenamiento |
| Caída del VPS (instancia única) | Panel y sitio sin servicio | Cloudflare sirve las páginas cacheadas aunque el origen caiga; runbook de restauración probado en S4 |
| Tablas del CMS expuestas por la API de Supabase | Fuga de datos | Esquema `cms` no expuesto; prueba automatizada que intenta leer con la clave anónima y espera un error |
| Cambio mayor de Payload o Next.js | Horas de migración inesperadas | Versiones fijadas; Renovate solo para parches automáticos; actualizaciones mayores planificadas |
| Pico de tráfico con caché fría | Sitio lento justo tras publicar | Pre-calentar las URLs clave tras la purga (petición del hook); prueba de carga en S11 |
| Credenciales del panel comprometidas | Contenido alterado | Cloudflare Access + bloqueo de intentos + historial de versiones para revertir |
| Proyecto de staging pausado por Supabase | Revisiones del club bloqueadas | Reactivar antes de cada revisión o pasar staging a Pro durante F3 y F4 |

---

## 12. Evolución técnica (V2–V4)

| Versión | Funcionalidad | Tecnología prevista |
| --- | --- | --- |
| V2 | Minuto a minuto en vivo | `matchEvents` cargados desde el panel; la página del partido escucha cambios con Server-Sent Events desde el CMS o con Supabase Realtime sobre una vista pública de solo lectura |
| V2 | Notificaciones push | Web Push (VAPID) + service worker; suscripciones guardadas en el CMS |
| V2 | Boletín por correo | Resend Audiences o Listmonk autoalojado |
| V2 | Tabla y resultados automáticos | Adaptador por proveedor en `apps/cms/jobs`, si el proveedor cubre la categoría del club |
| V2 | Estadísticas avanzadas | `playerSeasonStats` calculadas desde `matchEvents` con un trabajo programado |
| V3 | Socios, tienda y entradas | `apps/commerce-api` en NestJS sobre un proyecto o esquema separado de Supabase; Supabase Auth para hinchas; pasarela local (Payphone o Kushki); carnet con QR firmado |
| V3 | Almacenamiento de medios | Migración a Cloudflare R2 con el adaptador de almacenamiento de Payload |
| V4 | App móvil | Expo (React Native) que consume la misma API de contenido y `commerce-api`; tipos desde `packages/domain` |
| V4 | Sitio bilingüe | Localización de campos de Payload + rutas `/en` en Next.js |

---

## 13. ADR iniciales y decisiones pendientes

### 13.1 ADR a redactar en S2–S3

1. **ADR-001:** Stack (Payload 3 + Next.js + Supabase + monorepo pnpm/Turborepo).
2. **ADR-002:** Hosting, opción B frente a A.
3. **ADR-003:** Esquema `cms` y conexión a Supabase.
4. **ADR-004:** Estrategia de caché y revalidación (etiquetas + purga de Cloudflare).
5. **ADR-005:** Medios en disco local y plan de salida a R2.
6. **ADR-006:** Segundo factor del panel con Cloudflare Access.

### 13.2 Decisiones pendientes

| Decisión | Quién | Fecha límite |
| --- | --- | --- |
| Opción de hosting A o B (recomendada: B) | Club + Dev 1 | Fin de S2 |
| Proveedor del VPS y región | Dev 2 | Fin de S2 |
| Dominio oficial (.com o .ec) | Club | Fin de S1 |
| Plausible frente a GA4 (recomendado: Plausible) | Club | Fin de S2 |
| Staging en plan gratuito o Pro durante F3 y F4 | Club (presupuesto) | Fin de S4 |
| Además, todas las decisiones del club listadas en el documento de requisitos ("Decisiones que debe tomar el club antes de F1") | Club | Antes de S3 |

### 13.3 Primeras acciones (esta semana)

1. Enviar al club la lista de decisiones pendientes junto con este plan.
2. Crear las cuentas de GitHub (organización del club), Cloudflare y Supabase a nombre del club, no de personas.
3. Agendar el taller de descubrimiento (S1) y reservar la fecha de la sesión de fotos del plantel (a más tardar en S9).
