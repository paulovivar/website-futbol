# Deportivo Azogues — Sitio oficial

Portal oficial del Deportivo Azogues (Los Guacamayos). Este documento explica
cómo poner el sitio en marcha, conectarlo a Supabase y **probarlo paso a paso**.

- Requisitos del proyecto: [DeportivoAzogues-requisitos.md](DeportivoAzogues-requisitos.md)
- Plan de ejecución y stack: [plan.md](plan.md)

## Estado actual

| Entrega | Módulos | Estado |
| --- | --- | --- |
| 1 | Base del sitio, **E. Noticias**, **C. Primer equipo** | Lista para revisión del club |
| 2 | **D. Partidos y tabla** | Lista para revisión del club |
| 3 | **A. Portada** | Lista para revisión del club |
| 4 | **B. Club**, **F. Multimedia**, **G. Cantera**, **H. Afición**, **I. Patrocinadores** | Lista para revisión del club (textos de ejemplo por validar) |
| 5 | Formularios, **sala de prensa**, páginas legales, búsqueda, SEO y analítica | Lista para revisión del club (textos legales por revisar) |

El MVP está completo. Un enlace del CMS a una ruta que no existe aparece como
«(próximamente)» y no lleva a ninguna página.

> **Diseño provisional.** Colores, tipografía y el escudo «DA» son provisionales
> hasta que la directiva apruebe el manual de marca. Se cambian solo en
> [packages/ui/src/tokens.css](packages/ui/src/tokens.css).

---

## 1. Requisitos

- **Node.js 24 o superior** (`node -v`)
- **pnpm 12** (`npm install -g pnpm`)
- Opcional: acceso al proyecto de Supabase `website-futbol` para usar datos reales.

## 2. Arranque rápido (datos de ejemplo, sin base de datos)

Sin `DATABASE_URL`, el sitio usa una copia local de los datos de ejemplo:
[assets/seed/cms.json](assets/seed/cms.json).

```powershell
pnpm install
```

```powershell
pnpm --filter @azogues/web dev
```

Abre <http://localhost:3000>. En modo `dev` cada página se genera en cada visita.

Para probar como en producción (páginas pre-generadas e ISR):

```powershell
pnpm --filter @azogues/web build
```

```powershell
pnpm --filter @azogues/web start
```

## 3. Conectar con Supabase

El sitio **solo lee** la base de datos. Se conecta con el rol `web_lector`, creado
por [supabase-web-lector.sql](supabase-web-lector.sql), que:

- solo puede leer, nunca escribir (sesión de solo lectura forzada);
- solo ve las tablas que el sitio necesita (no ve `users` ni `form_submissions`);
- por las políticas RLS, nunca ve borradores ni contenido programado a futuro;
- lee las personas a través de la vista `cms.people_public`, que oculta la fecha
  de nacimiento de los menores y sus documentos de consentimiento (LOPDP).

El rol **ya existe** en el proyecto `website-futbol`, pero **no tiene contraseña**.
Hay que dársela una sola vez.

### 3.1 Poner la contraseña al rol

En Supabase → **SQL Editor**, ejecuta primero esto para generar una contraseña
segura (hexadecimal, sin símbolos que haya que escapar en la URL):

```sql
select encode(extensions.gen_random_bytes(24), 'hex') as contrasena;
```

Copia el resultado y úsalo aquí:

```sql
alter role web_lector with password 'PEGA_AQUI_LA_CONTRASENA';
```

Guárdala en tu gestor de contraseñas. No la compartas por chat ni la subas al
repositorio.

### 3.2 Armar la cadena de conexión

1. En Supabase, pulsa **Connect** (arriba) → pestaña de cadenas de conexión →
   **Session pooler**. Usa el pooler: la conexión directa `db.<ref>.supabase.co`
   solo funciona por IPv6.
2. Copia la URI. Tiene esta forma:
   `postgresql://postgres.zcwaskvdvqhnulhfisob:[YOUR-PASSWORD]@<host-del-pooler>:5432/postgres`
3. Cambia el usuario `postgres` por **`web_lector`** (deja el `.zcwaskvdvqhnulhfisob`)
   y pon la contraseña del paso 3.1:
   `postgresql://web_lector.zcwaskvdvqhnulhfisob:<contraseña>@<host-del-pooler>:5432/postgres`

### 3.3 Configurar el sitio

El archivo [apps/web/.env.local](apps/web/.env.local) ya existe (copia de
`.env.example`; está ignorado por git). Pega la cadena en `DATABASE_URL`:

```dotenv
DATABASE_URL=postgresql://web_lector.zcwaskvdvqhnulhfisob:<contraseña>@<host-del-pooler>:5432/postgres
```

### 3.4 Comprobar la conexión

```powershell
pnpm db:check
```

Debe terminar con «Todo correcto: el sitio puede leer Supabase.» El script
verifica, con la misma conexión que el sitio:

- conecta como `web_lector` y la sesión es de solo lectura;
- lee las 20 tablas o vistas que usa el sitio (muestra cuántas filas tiene cada una);
- no se ven borradores, los menores no exponen fecha de nacimiento, las tablas
  internas están bloqueadas y escribir está bloqueado.

Si falla, muestra una pista (ver [Problemas frecuentes](#7-problemas-frecuentes)).

### 3.5 Arrancar con datos reales

Reinicia el servidor (`dev` o `build` + `start`). Al arrancar, Next.js muestra
`Environments: .env.local`.

> Para volver a los datos de ejemplo, deja `DATABASE_URL=` vacía.

### Proyecto de Supabase nuevo

En un proyecto vacío, ejecuta en el SQL Editor, en este orden:

1. [supabase-esquema.sql](supabase-esquema.sql): crea el esquema `cms`.
2. [supabase-seed.sql](supabase-seed.sql): datos de ejemplo (ficticios).
3. [supabase-seed-entrega4.sql](supabase-seed-entrega4.sql): páginas de ejemplo de
   la Entrega 4 (identidad, contacto, formación, hinchas, patrocinio).
4. [supabase-seed-entrega5.sql](supabase-seed-entrega5.sql): páginas legales y
   enlaces del pie (Entrega 5).
5. [supabase-web-lector.sql](supabase-web-lector.sql): rol de solo lectura.

No expongas el esquema `cms` en la Data API (Settings → API → Exposed schemas).

---

## 4. Guía de prueba

Marca cada punto. Las URL son relativas a <http://localhost:3000>. Los datos son
ficticios ([supabase-seed.sql](supabase-seed.sql)); la temporada vigente es 2026.

### 4.1 Navegación general

- [ ] En escritorio, las 7 entradas del menú superior y todos los enlaces del pie
  (Sala de prensa, Contacto, Privacidad, Términos, Cookies) funcionan.
- [ ] La lupa de la cabecera (también en móvil) abre `/buscar`.
- [ ] Sobre el pie de **todas** las páginas aparece la franja de patrocinadores.
- [ ] En móvil (ancho de 375 px), aparece la barra inferior fija con Inicio,
  Partidos, Noticias, Equipo y «Más». «Más» despliega las demás secciones.
- [ ] La sección actual se resalta en el menú.
- [ ] Una URL inexistente (`/no-existe`) muestra la página 404 en español.

### 4.2 Portada (módulo A)

- [ ] Bajo el menú, la franja muestra el **último resultado** (Gualaceo 2–1
  Azogues, con «D» de derrota) y el **próximo partido** (Azogues vs. J. Tambo)
  con fecha, hora y botón **Entradas**. Cada partido enlaza a su ficha.
- [ ] La noticia destacada es la **fijada por el club** en `cms.home`
  («Abiertas las inscripciones para la cantera 2027»). Si se quita la fijada,
  pasa a destacarse la más reciente.
- [ ] La rejilla de últimas noticias no repite la destacada (hasta 6).
- [ ] Próximo partido con cuenta regresiva, junto a la tabla compacta con la
  fila del Deportivo Azogues resaltada.
- [ ] Últimos 3 resultados, **galería reciente** (2 galerías) y 4 accesos rápidos
  (Entradas, Calendario, Tabla, Tienda).
- [ ] En móvil (375 px) no hay desplazamiento horizontal y la franja se lee
  en dos líneas por partido.
- [ ] Sin carruseles automáticos ni ventanas emergentes.

### 4.3 Noticias (módulo E)

- [ ] `/noticias` muestra **4 noticias**: una destacada grande y el resto en cuadrícula.
- [ ] Los filtros por categoría funcionan. `/noticias/comunicados` muestra el comunicado de horarios.
- [ ] `/noticias/categoria/comunicados` redirige a `/noticias/comunicados`.
- [ ] Al abrir «Victoria 2-1 ante Unión Cañari» se ven:
  - la categoría, la fecha y la foto (con la imagen de respaldo «DA» mientras no haya medios);
  - **Partido relacionado**, que enlaza al partido;
  - **Protagonistas**, que enlazan a las fichas de Danny Cabrera y Christian Vintimilla;
  - los botones para compartir;
  - «Más de Primer equipo».
- [ ] La URL sigue el formato `/noticias/2026/10/victoria-2-1-ante-union-canari`.
  Si se cambia el mes (`/noticias/2026/11/victoria-…`), da 404.

### 4.4 Primer equipo (módulo C)

- [ ] `/equipo` redirige a `/equipo/plantilla`.
- [ ] La plantilla 2026 está agrupada en Arqueros, Defensas, Mediocampistas y Delanteros, con dorsal.
- [ ] «Temporada 2027» muestra el aviso «aún no está publicada».
- [ ] La ficha `/equipo/jugadores/danny-cabrera` muestra:
  - datos con edad, nacionalidad y estatura;
  - estadísticas de la temporada (4 partidos, 3 goles);
  - partidos con alineación (enlazan al partido);
  - noticias donde aparece.
- [ ] `/equipo/cuerpo-tecnico` y `/equipo/cuerpo-medico` listan al staff; cada ficha abre.
- [ ] `/equipo/estadisticas` muestra los rankings (goleadores, minutos, tarjetas) y la tabla completa.
  En móvil, la tabla se desplaza dentro de su recuadro, no toda la página.

### 4.5 Partidos y tabla (módulo D)

- [ ] `/partidos` muestra:
  - el **próximo partido** (Azogues vs. Juventud Tambo, domingo 13 de diciembre, 15:30, hora de Ecuador);
  - la cuenta regresiva y el botón **Comprar entradas** (abre una ventana nueva);
  - el último resultado y los resultados recientes;
  - la tabla resumida.
- [ ] `/partidos/calendario` agrupa por mes los 2 partidos por jugar.
- [ ] `/partidos/resultados` muestra 4 partidos jugados, del más reciente al más antiguo,
  con su resultado: 2 victorias, 1 empate y 1 derrota (la más reciente, en Gualaceo).
- [ ] `/partidos/2026/azogues-vs-union-canari` muestra:
  - el marcador 2-1 y los goleadores con minuto (el penal marcado con «(p)»);
  - Finalizado · Victoria;
  - la crónica y la previa;
  - la alineación con el capitán (C), titulares y suplentes;
  - las incidencias (gol, amarilla, cambio, gol rival);
  - el **video** resumen y la **galería** del partido;
  - la noticia del partido.
- [ ] Un partido por jugar (`/partidos/2026/azogues-vs-juventud-tambo`) muestra la
  cuenta regresiva y el botón de entradas, sin crónica.
- [ ] `/partidos/tabla`: el Deportivo Azogues aparece 2.º, con la fila resaltada,
  la fecha de actualización y la leyenda de abreviaturas.
- [ ] `/partidos/competiciones` redirige a la única competición, que muestra
  formato, reglamento, tabla y próximos partidos.

### 4.6 Club, Multimedia, Cantera, Afición y Patrocinadores (Entrega 4)

Los textos de Identidad, Contacto, Formación, Hinchas y Patrocina al club son
**de ejemplo** y dicen «pendiente de validar»: la directiva debe reemplazarlos.

- [ ] **Club** (`/club`): seis accesos y un submenú rojo con todas las páginas.
  - `/club/historia`: línea de tiempo con **2 hitos** (fundación 2005 y descenso
    2008). Los 2 hitos en borrador no aparecen. Palmarés y Figuras avisan que se
    publicarán más adelante.
  - `/club/directiva`: Presidente y Vicepresidenta, con «Desde el 1 de enero de 2025».
  - `/club/instalaciones` y `/club/contacto`: botones **Cómo llegar** y **Ver mapa**
    (no se incrusta un mapa: abren OpenStreetMap y Google Maps en otra ventana).
  - `/club/contacto`: correos general, prensa y comercial, teléfono, dirección y horario.
- [ ] **Multimedia** (`/multimedia`): galerías y videos recientes.
  - Una galería abre el **visor a pantalla completa**: flechas ← →, botones
    Anterior/Siguiente, deslizar en móvil, crédito «Foto: …» y **Esc** para cerrar
    (el foco vuelve a la miniatura).
  - `/multimedia/videos` agrupa por tipo (Resúmenes, Ruedas de prensa). El video
    **no carga nada de YouTube hasta pulsar ▶**. Los IDs de ejemplo no son videos
    reales: YouTube dirá «video no disponible», es lo esperado.
- [ ] **Cantera** (`/cantera`): Sub-17 y Sub-15, más Proceso formativo.
  - `/cantera/sub-17`: horarios, entrenador (Raúl Cárdenas), inscripciones y
    contacto. **No aparece ningún jugador juvenil** (LOPDP).
- [ ] **Afición** (`/aficion`): cuatro accesos y el próximo partido.
  - `/aficion/entradas`: precios en dólares, puntos de venta, normas y el mismo
    bloque de próximo partido que la portada.
  - `/aficion/tienda`: **2 productos** con precio referencial y dónde comprar
    (la gorra está en borrador y no aparece; no hay compra en línea).
  - `/aficion/redes`: las 5 redes del club.
- [ ] **Patrocinadores** (`/patrocinadores`): 3 patrocinadores por nivel
  (principal, oficial, colaborador). «Transportes del Austro» está inactivo y no
  aparece en ningún lado. `/patrocinadores/patrocina` muestra espacios, niveles
  y el correo comercial.

### 4.7 Formularios, sala de prensa, búsqueda y SEO (Entrega 5)

**Formularios** (`/club/contacto`, `/patrocinadores/patrocina`, `/prensa`):

- [ ] Sin claves, en `dev` el formulario avisa «Modo demostración»: valida todo
  pero no envía correos. Con `next start` (producción) responde «no disponible»
  salvo que `FORMS_DEMO=true`.
- [ ] Enviar vacío: mensaje «Revisa los campos marcados», cada campo dice su error
  y el foco salta al primero.
- [ ] Corregir solo un campo y reenviar: lo escrito no se pierde.
- [ ] Envío válido: mensaje de confirmación y el foco va a él.
- [ ] La casilla de privacidad es obligatoria y enlaza a `/legales/privacidad`.
- [ ] Con claves reales (ver «Formularios en producción»), el correo llega al
  buzón del área (`general`, `prensa` o `comercial` de `site_settings.contact`)
  y «Responder» contesta a quien escribió.

**Sala de prensa** (`/prensa`): últimos comunicados, kit de prensa con tipo y
tamaño de cada archivo (la descarga se activa con `MEDIA_BASE_URL`) y formulario
de acreditación.

**Legales:** `/legales/privacidad`, `/legales/terminos` y `/legales/cookies`
son **textos de ejemplo**: debe revisarlos el asesor legal del club (LOPDP).

**Búsqueda** (`/buscar`): `guaman` encuentra a «Luis Guamán» (sin tildes),
`tambo` el próximo partido. Busca en noticias, primer equipo, partidos,
galerías, videos, cantera y páginas. Los resultados no se indexan (`noindex`).

**SEO y analítica:**

- [ ] `/sitemap.xml` lista todas las páginas públicas (no las búsquedas, ni
  borradores, ni noticias programadas).
- [ ] `/robots.txt` permite todo; con `SITE_NOINDEX=true` (staging) lo bloquea.
- [ ] Al compartir una página sin foto propia sale `/opengraph-image` (1200×630).
- [ ] En el código fuente: JSON-LD `SportsTeam` en todas las páginas,
  `NewsArticle` en cada noticia y `SportsEvent` en cada partido.
- [ ] Plausible solo se carga si existe `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`. No usa
  cookies, por eso el sitio no muestra aviso de cookies.

#### Formularios en producción

Variables en el servidor (nunca en el repositorio ni en un chat):
`RESEND_API_KEY`, `FORMS_FROM` (remitente con dominio verificado en Resend),
`TURNSTILE_SECRET_KEY` y `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (Cloudflare Turnstile).
El sitio **no guarda** los formularios en la base: los envía por correo. Cada IP
puede enviar 5 formularios válidos cada 10 minutos.

### 4.8 Privacidad y reglas de publicación

Todos estos casos están en los datos de ejemplo **a propósito**:

| Caso | URL | Esperado |
| --- | --- | --- |
| Noticia en borrador | `/noticias/2026/12/danny-cabrera-renueva-hasta-2027` | 404, y no aparece en ningún listado |
| Noticia programada para el 11 de diciembre de 2026, 12:00 (hora de Ecuador) | `/noticias/2026/12/convocatoria-para-recibir-a-juventud-tambo` | 404 hasta esa hora; después aparece sola (ver 4.9) |
| Jugador menor publicado (Sub-17) | `/equipo/jugadores/mateo-guaman` | 404: los menores no aparecen en el primer equipo |
| Jugador menor en borrador | `/equipo/jugadores/joel-sinchi` | 404 |
| Directivo (no es del primer equipo) | `/equipo/jugadores/hernan-palacios` | 404 |
| Staff abierto como jugador | `/equipo/jugadores/fernando-ullauri` | Redirige a `/equipo/cuerpo-tecnico/fernando-ullauri` |
| Juveniles de la cantera | `/cantera/sub-17` | Solo entrenadores; ningún jugador menor |
| Página legal inexistente | `/legales/otra` | 404 |
| Autorización firmada de un menor (PDF) | `/prensa` | No aparece: solo se listan los archivos del kit de prensa |
| Búsqueda de un menor | `/buscar?q=mateo` | Sin resultados del primer equipo |
| Búsqueda de una noticia programada | `/buscar?q=convocatoria` | No aparece hasta su hora |
| Hitos de historia en borrador | `/club/historia` | No aparecen «Descenso a Segunda Categoría» ni «Lanzamiento del sitio» |
| Producto en borrador | `/aficion/tienda` | No aparece «Gorra oficial» |
| Patrocinador inactivo | `/patrocinadores` y pie | No aparece «Transportes del Austro» |
| Categoría inexistente | `/cantera/sub-99` | 404 |

- [ ] Con Supabase conectado, `pnpm db:check` confirma que el rol del sitio no
  puede leer borradores (noticias, páginas, historia, productos), patrocinadores
  inactivos, kits de prensa en borrador, documentos privados (autorizaciones),
  fechas de nacimiento de menores, usuarios ni formularios.

### 4.9 Actualización del contenido (solo con Supabase conectado)

Las páginas se regeneran solas cada cierto tiempo (ISR): **1 minuto** en
Partidos y **5 minutos** en el resto. Prueba con `build` + `start`:

1. En Supabase → Table Editor → `cms.standings`, cambia los `points` de un equipo.
2. Abre `/partidos/tabla`. La primera visita tras el minuto aún sirve la versión
   anterior y regenera la página en segundo plano; recarga y verás el cambio.
3. Deshaz el cambio.

En modo `dev` el cambio se ve al recargar, sin esperar.

> Hoy los cambios se hacen en el Table Editor. El panel de redacción (Payload
> CMS) y la revalidación inmediata al publicar llegan con la fase F2 de plan.md.

### 4.10 Accesibilidad (WCAG 2.2 AA)

- [ ] Con **Tab** desde el inicio, el primer elemento es «Saltar al contenido»,
  y el foco siempre es visible (contorno amarillo).
- [ ] Todo se puede usar solo con teclado: menú «Más», filtros y tablas con desplazamiento.
- [ ] Con zoom al 200 %, no hay texto cortado ni desplazamiento horizontal de la página.
- [ ] Los resultados V/E/D no dependen solo del color: llevan letra y texto para lector de pantalla.
- [ ] Las horas están en formato 24 h, con «(hora de Ecuador)».

---

## 5. Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm install` | Instala dependencias del monorepo |
| `pnpm --filter @azogues/web dev` | Servidor de desarrollo en el puerto 3000 |
| `pnpm --filter @azogues/web build` | Build de producción (`.next/standalone`) |
| `pnpm --filter @azogues/web start` | Sirve el build de producción |
| `pnpm typecheck` | Comprobación de tipos en todos los paquetes |
| `pnpm db:check` | Diagnóstico de la conexión con Supabase |

## 6. Estructura

```text
apps/web/                 Sitio público (Next.js 16, App Router)
  app/                    Rutas: noticias/, equipo/, partidos/, club/, multimedia/,
                          cantera/, aficion/, patrocinadores/, prensa/, legales/,
                          buscar/, sitemap.ts, robots.ts, opengraph-image.tsx
  modules/                Código por módulo: news/, team/, matches/, home/, media/,
                          sponsors/, pages/ (páginas editables y portadas de sección),
                          forms/ (formularios accesibles)
  components/             Cabecera, pie, menús, texto enriquecido, bloques de página
  lib/content/            Acceso a datos: load.ts (Supabase o JSON), repository.ts y search.ts
  lib/forms/              Server Action, Turnstile, envío con Resend
  scripts/check-db.mjs    Diagnóstico de conexión
packages/domain/          Tipos y reglas del núcleo (partido, persona, noticia…)
packages/ui/              Sistema de diseño: tokens.css y componentes base
packages/validation/      Esquemas Zod de los formularios
packages/config/          Configuración compartida de TypeScript
assets/seed/cms.json      Copia de los datos de ejemplo (modo sin base de datos)
supabase-*.sql            Esquema, datos de ejemplo y rol de solo lectura
```

Las reglas de visibilidad se aplican en tres capas: en Supabase (políticas RLS
del rol `web_lector`), en el SQL de [load.ts](apps/web/lib/content/load.ts) y en
[repository.ts](apps/web/lib/content/repository.ts). Así siguen valiendo aunque
cambie la fuente de datos.

## 7. Problemas frecuentes

| Síntoma | Causa y solución |
| --- | --- |
| `password authentication failed` | La contraseña no coincide, o el rol aún no tiene una: repite el paso 3.1. |
| `Tenant or user not found` | El usuario debe ser `web_lector.zcwaskvdvqhnulhfisob` (con el punto y la referencia) y el host debe ser el del **Session pooler** de tu proyecto. |
| `ENOTFOUND` / `ETIMEDOUT` | Host mal copiado, o se está usando la conexión directa (solo IPv6). Usa el Session pooler. |
| `EMAXCONNSESSION max clients reached in session mode` | Se agotaron las 15 conexiones del Session pooler. El sitio usa 1 conexión por proceso ([load.ts](apps/web/lib/content/load.ts)); si aparece, revisa que no haya otros procesos (otro `dev`, scripts) conectados a la vez. |
| `permission denied for table …` | Una página nueva lee una tabla sin permiso para `web_lector`: añade el `GRANT` y la política en `supabase-web-lector.sql` y aplícalos. |
| URL inválida | La contraseña tiene `@ : / # ?`. Usa la contraseña hexadecimal del paso 3.1. |
| El formulario dice «no disponible» | Producción sin claves de Resend/Turnstile. Configúralas o, en staging, usa `FORMS_DEMO=true`. |
| El build falla con Supabase pero no sin él | Ejecuta `pnpm db:check`: el build lee la base para pre-generar las páginas. |
| No se ven cambios hechos en Supabase | Espera el tiempo de ISR (1 o 5 min) y recarga dos veces, o usa `dev`. |
| Las imágenes salen como bloques rojos con «DA» | Es la imagen de respaldo: falta `MEDIA_BASE_URL` (los medios llegan con el CMS). |

## 8. Limitaciones conocidas

- **Imágenes reales:** no hay medios cargados; se muestran las imágenes de respaldo de marca.
- **Textos institucionales:** identidad, himno, formación, hinchas y patrocinio son
  de ejemplo. El palmarés y las figuras se publican cuando el club los valide.
- **Formularios:** necesitan las claves de Resend y Turnstile; sin ellas no envían.
- **Textos legales:** son una base de trabajo; los debe revisar el asesor legal.
- **Escudo:** `app/icon.svg` es un marcador «DA»; reemplazar por el oficial.
- **Búsqueda:** recorre el contenido en memoria; suficiente para cientos de
  noticias. Con miles, pasar a búsqueda de texto de Postgres.
- **Límite de envíos:** en memoria, válido para un solo contenedor.
- **Videos:** los IDs de YouTube de ejemplo no existen.
- **Cantera:** sin fichas de juveniles (V2, con autorización de los representantes).
- **Tienda:** catálogo sin compra en línea (V3). El minuto a minuto en vivo y la
  tabla automática son de V2.
- **Edición de contenido:** se hace por ahora en el Table Editor de Supabase. El
  panel Payload CMS es de la fase F2.
- **Control de versiones:** el repositorio está en git, pero el trabajo de las
  entregas aún no tiene commit.
