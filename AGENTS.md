# Guía del proyecto — Deportivo Azogues (`website-futbol`)

Este archivo es la **única fuente de verdad** de instrucciones para todos los agentes que trabajan en este repositorio (**Antigravity**, **Claude Code**, etc.). `CLAUDE.md` en la raíz solo importa este archivo (`@AGENTS.md`).

---

## 1. Idioma y comunicación

- Responde siempre en **español** en explicaciones, planes, resúmenes, comentarios de documentación y artefactos.
- Mantén en inglés identificadores de código, nombres de rutas/archivos existentes, comandos y términos técnicos estándar salvo que se indique lo contrario.

---

## 2. Contexto y documentos clave

Portal oficial del **Deportivo Azogues (Los Guacamayos)**. Antes de tomar decisiones de arquitectura o producto, consulta:

- `README.md`: estado actual de entregas (MVP Entregas 1–5), arranque rápido, conexión a Supabase, guía de pruebas y limitaciones conocidas.
- `DeportivoAzogues-requisitos.md`: requisitos funcionales, módulos A–J, reglas de negocio y criterios de cierre.
- `plan.md`: plan de ejecución, stack técnico (incluyendo la futura fase F2 con Payload CMS en `apps/cms`) y arquitectura de despliegue.
- `apps/web/AGENTS.md`: reglas específicas de Next.js 16 (revisar `apps/web/node_modules/next/dist/docs/` cuando se usen APIs de Next.js que puedan haber cambiado).

---

## 3. Stack y estructura del monorepo

Monorepo con **pnpm 12** + **Turborepo** + **Node.js >= 24** + **TypeScript `strict`**:

- `apps/web` (`@azogues/web`): sitio público en **Next.js 16** (App Router), **React 19**, **Tailwind CSS v4** y cliente `postgres`.
  - `app/`: rutas públicas (`/noticias`, `/equipo`, `/partidos`, `/club`, `/multimedia`, `/cantera`, `/aficion`, `/patrocinadores`, `/prensa`, `/legales`, `/buscar`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`).
  - `modules/`: lógica y vistas agrupadas por módulo (`home`, `news`, `team`, `matches`, `media`, `sponsors`, `pages`, `forms`).
  - `lib/content/`: capa de lectura (`load.ts`, `repository.ts`, `search.ts`). Sin `DATABASE_URL`, usa `assets/seed/cms.json`.
  - `lib/forms/`: Server Action, validación Turnstile y envío con Resend.
- `packages/domain`: tipos y reglas de negocio del núcleo.
- `packages/ui`: sistema de diseño (`src/tokens.css` y componentes base). Los colores, tipografía y escudo «DA» son provisionales y se cambian solo en `tokens.css`.
- `packages/validation`: esquemas **Zod** compartidos para formularios.
- `packages/config`: configuración compartida de TypeScript.
- `supabase-*.sql`: esquema `cms` (`supabase-esquema.sql`), datos de ejemplo (`supabase-seed*.sql`) y rol de solo lectura (`supabase-web-lector.sql`).

---

## 4. Reglas críticas de arquitectura, seguridad y privacidad (LOPDP)

1. **Solo lectura desde `apps/web`:** el sitio público nunca escribe en la base de datos. Se conecta con el rol `web_lector` (sesión de solo lectura forzada) vía Session pooler de Supabase.
2. **Esquema `cms` privado:** no exponer el esquema `cms` en la Data API pública de Supabase.
3. **Visibilidad en tres capas:** toda regla de publicación/privacidad debe cumplirse en:
   - Políticas RLS de Supabase (`supabase-web-lector.sql`),
   - Consultas SQL en `apps/web/lib/content/load.ts`, y
   - Filtros de repositorio en `apps/web/lib/content/repository.ts`.
4. **Protección de menores y contenido no publicado:**
   - Nunca mostrar borradores, noticias programadas a futuro, patrocinadores inactivos ni tablas internas (`users`, `form_submissions`).
   - Leer personas siempre desde `cms.people_public` (oculta fecha de nacimiento y documentos de consentimiento de menores).
   - No exponer fichas de jugadores juveniles en primer equipo ni en `/cantera`.
5. **Secretos:** nunca escribir, imprimir en logs/chat ni commitear contraseñas ni claves (`DATABASE_URL`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`).
6. **UX y accesibilidad (WCAG 2.2 AA):**
   - Navegación completa por teclado, foco visible y contraste AA.
   - Horas en formato 24 h con indicación de hora de Ecuador.
   - Sin carruseles automáticos ni ventanas emergentes; videos de YouTube con fachada ligera (cargar reproductor solo al hacer clic).

---

## 5. Comandos habituales

- `pnpm install` — instala dependencias del monorepo.
- `pnpm --filter @azogues/web dev` — servidor de desarrollo en `http://localhost:3000`.
- `pnpm --filter @azogues/web build` — build de producción (`.next/standalone`).
- `pnpm --filter @azogues/web start` — sirve el build de producción.
- `pnpm typecheck` — verificación de tipos en todo el monorepo.
- `pnpm db:check` — valida conexión `web_lector`, modo solo lectura, las 20 tablas/vistas y restricciones RLS/LOPDP.

---

## 6. Skills del proyecto (`.agents/skills/`)

Antes de modificar base de datos o código React/Next.js, consulta la skill correspondiente:

- **Postgres / Supabase** (esquema, SQL, RLS, índices, consultas): `.agents/skills/supabase-postgres-best-practices/SKILL.md`
- **React / Next.js** (rendimiento, Server/Client Components, data fetching, bundles): `.agents/skills/vercel-react-best-practices/SKILL.md`

---

## 7. Protocolo de trabajo con múltiples agentes (Claude Code + Antigravity)

- **Fuente única:** cualquier cambio de reglas, convenciones o arquitectura se documenta aquí (`AGENTS.md`), nunca duplicado en `CLAUDE.md`.
- **Handoff entre sesiones/agentes:** al cerrar una entrega, cambio importante o decisión técnica, actualiza el estado en `README.md` y/o `plan.md` para que el otro agente reciba contexto actualizado sin depender de historiales de chat privados.
- **Trabajo en paralelo:** si ambos agentes corren simultáneamente, no deben editar los mismos archivos en la misma copia de trabajo (usar ramas distintas con `git worktree`).
- **Verificación antes de cerrar:** ejecutar `pnpm typecheck` (y `pnpm --filter @azogues/web build` o `pnpm db:check` si hubo cambios relevantes de rutas/BD) antes de dar una tarea por completada.
