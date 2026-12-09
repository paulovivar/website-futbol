# Plan de trabajo y arquitectura del sitio web oficial del Deportivo Azogues

Dec 7, 2026 · @Paulo

## Resumen ejecutivo

Se propone un portal oficial con un CMS headless y un frontend renderizado en servidor, lanzado en un MVP de 10–12 semanas centrado en noticias, plantilla, partidos y tabla, y ampliado después con tienda, socios y entradas. La decisión clave es dimensionar el sitio a un club regional con un equipo de contenido de 1–3 personas: pocos módulos bien resueltos, carga rápida en móvil y un panel que un periodista del club pueda usar sin ayuda técnica.

### Contexto del club

- Deportivo Azogues, "los Guacamayos", se fundó el 25 de mayo de 2005 en Azogues, Cañar, y juega como local en el estadio municipal Jorge Andrade Cantos ([Wikipedia](https://en.wikipedia.org/wiki/Deportivo_Azogues); [estadio](https://en.wikipedia.org/wiki/Estadio_Jorge_Andrade)).
- Llegó a la Serie A del fútbol ecuatoriano y descendió en 2008 ([El Universo](https://www.eluniverso.com/2008/09/27/0001/15/5913A8BD8E394AB1A2D343EA08EAA416.html)); bajó de la Serie B a Segunda Categoría en 2015 y las fuentes públicas lo registran como disuelto en 2016.
- Por eso el sitio debe nacer con un modelo de datos que sirva a cualquier categoría (Segunda Categoría provincial, Serie B o Serie A) y con una sección de historia que cuente las etapas del club con fechas.

### Alcance de este documento

Cubre qué se construye, cómo se organiza, qué páginas tiene, cómo se administra el contenido y en qué orden se desarrolla. No incluye código, consultas ni configuraciones.

### Supuestos de trabajo

- Equipo de desarrollo: 1–2 desarrolladores full-stack, 1 diseñador UX/UI a tiempo parcial.
- Equipo de contenido del club: 1–3 personas (prensa, redes, fotografía).
- Tráfico esperado: bajo en días normales, picos de 10–50 veces el día de partido o de un fichaje.
- Presupuesto de infraestructura moderado; se prefieren servicios gestionados con capa gratuita o de bajo costo.
- Idioma principal: español de Ecuador; inglés queda para versiones posteriores.

## Análisis de referencias

Los nueve sitios de referencia comparten un mismo esqueleto: portada dominada por el próximo partido y las noticias, una franja fija de resultados, plantilla en tarjetas con foto recortada y ficha por jugador, y accesos visibles a entradas y tienda. Lo que los separa es el volumen de contenido y las funciones de negocio (socios, venta, streaming), que el Deportivo Azogues debe incorporar por etapas.

| Patrón observado | Dónde se ve con más claridad | Adaptación para el Deportivo Azogues | Etapa |
| --- | --- | --- | --- |
| Portada con "match centre": próximo partido con cuenta regresiva y último resultado arriba del todo | Manchester City, Liverpool, Arsenal | Bloque fijo bajo el menú con próximo partido, último resultado y botón a entradas o a cómo llegar al estadio | MVP |
| Noticia principal a ancho completo y rejilla de 3–6 noticias con categoría visible | Real Madrid, FC Barcelona, Bayern | Una noticia destacada y rejilla de 6 con etiqueta de color por categoría | MVP |
| Plantilla agrupada por posición, tarjetas con foto de estudio sobre fondo de marca y número grande | Liverpool, Arsenal, Dortmund | Sesión de fotos anual del plantel con fondo único; tarjetas por posición | MVP |
| Ficha de jugador con datos básicos, estadísticas de la temporada y noticias relacionadas | Manchester City, Bayern | Ficha con datos básicos y estadísticas simples cargadas a mano (partidos, goles, tarjetas) | MVP (estadísticas avanzadas después) |
| Detalle de partido con alineaciones, eventos minuto a minuto y galería posterior | Liverpool, Real Madrid | Detalle con resultado, goleadores, alineación y crónica; minuto a minuto en versión posterior | MVP básico |
| Historia contada como línea de tiempo con hitos y palmarés | Boca Juniors, River Plate, FC Barcelona | Línea de tiempo 2005–hoy con ascensos, descensos y figuras del club | MVP |
| Menú grande con submenús visuales ("mega menú") en escritorio y menú inferior o hamburguesa en móvil | Bayern, Dortmund, Real Madrid | Menú de 6–7 entradas; en móvil, barra con Inicio, Partidos, Noticias, Equipo | MVP |
| Zona de socios con registro, beneficios y carnet | Boca Juniors, River Plate | Registro de hinchas y carnet digital | Versión 3 |
| Tienda y venta de entradas integradas con la marca | Real Madrid, Arsenal, Liverpool | Enlace a tienda externa o catálogo simple primero; venta propia después | Versiones 2–3 |
| Sección de patrocinadores con logos jerarquizados al pie y página comercial | Todos | Franja de patrocinadores en el pie y página "Patrocina al club" con formulario | MVP |
| Video propio, entrevistas y resúmenes en un hub multimedia | FC Barcelona, Real Madrid, Bayern | Videos alojados en YouTube del club e insertados; el sitio no aloja video en el MVP | MVP |
| Sitio multilingüe | Todos los europeos | Solo español al inicio; dejar el modelo de contenido preparado para traducción | Posterior |

**Qué no copiar:** carruseles automáticos que esconden contenido, portadas con más de 10 bloques, ventanas emergentes de suscripción al entrar y aplicaciones pesadas que tardan en cargar con datos móviles. En Ecuador gran parte del tráfico llegará desde redes sociales en teléfonos de gama media, así que el peso de cada página manda sobre el efecto visual.

*Nota:* el análisis resume patrones públicos de estos sitios a diciembre de 2026; conviene que el diseñador haga una revisión visual propia de 2–3 de ellos (sugerencia: Liverpool, Dortmund y River Plate) antes de los wireframes.

## Objetivos del sitio y perfiles de usuario

El sitio debe ser la fuente oficial y más rápida de información del club: si un dato sale en redes, debe existir antes o al mismo tiempo en la web.

### Objetivos medibles para el primer año

- Publicar la convocatoria, el resultado y la crónica de cada partido el mismo día.
- Carga de la portada en menos de 2,5 s (LCP) en un móvil 4G de gama media.
- Que un redactor publique una noticia con fotos en menos de 10 minutos desde el panel.
- Aparecer en el primer resultado de Google para "Deportivo Azogues" y "Guacamayos Azogues".
- Captar al menos 3 contactos comerciales al trimestre desde la página de patrocinio.

### Perfiles de usuario

| Perfil | Qué busca | Qué le debe resolver el sitio |
| --- | --- | --- |
| Hincha local | Próximo partido, hora, entradas, resultado | Portada con próximo partido, calendario, información de entradas |
| Hincha migrante (España, EE. UU.) | Noticias, videos, resultados en su horario | Noticias, multimedia, horarios con zona horaria indicada |
| Periodista y medios | Plantilla, fotos oficiales, comunicados | Sala de prensa con comunicados y descargas |
| Familias de juveniles | Horarios de formativas, inscripciones | Sección de categorías formativas con contacto |
| Empresa o patrocinador | Alcance, audiencia, paquetes | Página comercial con datos y formulario |
| Equipo del club | Publicar rápido y sin errores | Panel administrativo con roles y flujos simples |

## Estructura funcional

El sistema se organiza en 10 módulos que comparten un mismo núcleo de entidades (persona, equipo, temporada, competición, partido, publicación, medio, patrocinador). Cada módulo público (A–I) solo lee datos; el módulo J es el único que los escribe.

| Módulo | Submódulos | MVP | Posterior |
| --- | --- | --- | --- |
| A. Portal principal | Inicio, noticia destacada, próximo partido, últimos resultados, mini tabla, galería reciente, accesos rápidos, franja de patrocinadores | Todo | Personalización por usuario registrado |
| B. Institucional | Historia (línea de tiempo), identidad y símbolos, misión y visión, directiva, instalaciones, contacto, transparencia | Todo menos transparencia | Documentos de transparencia y estatutos |
| C. Primer equipo | Plantilla por posición, ficha de jugador, cuerpo técnico, cuerpo médico, dorsales, estadísticas individuales | Todo con estadísticas básicas | Estadísticas avanzadas, comparador de jugadores, histórico de plantillas |
| D. Competencias y partidos | Calendario, próximos, resultados, detalle de partido, estadísticas del encuentro, tabla de posiciones, torneos | Todo; tabla cargada a mano | Minuto a minuto en vivo, tabla automática por API, histórico de temporadas |
| E. Noticias | Institucionales, deportivas, comunicados, fichajes, categorías y etiquetas, detalle | Todo | Suscripción por correo, noticias relacionadas automáticas |
| F. Multimedia | Galerías, videos, entrevistas, ruedas de prensa, resúmenes, audiovisual institucional | Galerías y videos insertados de YouTube | Contenido exclusivo y transmisiones |
| G. Formativas | Equipos juveniles, categorías, jugadores, cuerpo técnico formativo, proceso de formación | Categorías, entrenadores, información de inscripción | Fichas de juveniles (con consentimiento), resultados de formativas |
| H. Aficionados | Información para hinchas, comunidad, entradas, próximos partidos, productos, redes sociales | Información de entradas y puntos de venta, redes, catálogo de productos sin compra | Registro, carnet, tienda y entradas en línea, comunidad |
| I. Patrocinadores | Patrocinadores oficiales, socios comerciales, espacios publicitarios, página para empresas | Todo | Panel de métricas para patrocinadores |
| J. Administración | Panel, noticias, jugadores y staff, partidos y resultados, campeonatos, galerías, patrocinadores, usuarios y permisos, contenido institucional | Todo | Flujo de aprobación editorial, programación avanzada, auditoría detallada |

### Reglas de negocio que conviene fijar desde el inicio

- Una persona puede tener varios roles a lo largo del tiempo (juvenil, jugador, entrenador); se modela la persona una vez y su vínculo por temporada.
- Los dorsales y la plantilla pertenecen a una temporada, no al jugador; así se conserva el histórico.
- Un partido pertenece a una competición y una fase; la tabla se puede cargar a mano o calcular desde los resultados.
- Los datos de menores en formativas solo se publican con autorización escrita de sus representantes, según la Ley Orgánica de Protección de Datos Personales de Ecuador.
- Todo contenido tiene estado (borrador, programado, publicado, archivado) y fecha de publicación.

## Arquitectura técnica

Se recomienda un monolito modular en dos piezas desacopladas: un CMS headless en TypeScript con la base de datos en Supabase (PostgreSQL gestionado), que entrega el panel administrativo y la API de contenido, y un frontend React renderizado en servidor que publica páginas estáticas regeneradas al publicar. Los servicios transaccionales (tienda, entradas, socios) se agregan después como un servicio propio, sin tocar el núcleo de contenido.

&#91;embedded content: Arquitectura general · MVP y versión 3\]

Las visitas del público llegan a páginas en caché y nunca al CMS; el CMS avisa al frontend cuando se publica algo, y el servicio transaccional de la versión 3 se agrega al lado sin tocar el núcleo de contenido.

### Qué necesita el proyecto y cómo influye en la arquitectura

| Necesidad | Consecuencia arquitectónica |
| --- | --- |
| 80 % del MVP es contenido editorial (noticias, fichas, galerías) | El panel administrativo es la mitad del trabajo: conviene obtenerlo de un CMS y no construirlo |
| Picos fuertes el día de partido | Páginas pre-renderizadas detrás de una CDN; el servidor de contenido no recibe el tráfico público |
| El SEO y la vista previa en redes son el canal principal de entrada | Renderizado en servidor, metadatos por página y datos estructurados |
| Equipo pequeño con experiencia en React, NestJS, PostgreSQL y Docker | Un solo lenguaje (TypeScript) en todo el sistema y una sola base de datos relacional |
| Futuras ventas y socios | Dominio transaccional separado del de contenido para aislar pagos y datos personales |

### Opciones evaluadas para el backend

| Opción | Ventajas | Desventajas | Veredicto |
| --- | --- | --- | --- |
| CMS tradicional acoplado (WordPress con tema) | Arranque rápido, muchos plugins | Rendimiento y seguridad dependen de plugins; modelar partidos y plantillas es forzado; difícil de escalar a tienda propia | Descartado |
| API a medida en NestJS + panel React propio | Control total, encaja con la experiencia del equipo | Construir el panel, editor enriquecido, medios y permisos toma 6–8 semanas extra | Reservado para servicios transaccionales (v2+) |
| CMS headless en TypeScript con base de datos en Supabase (p. ej. Payload o Strapi) | Panel, roles, editor, medios y API listos; modelos de datos a medida; autoalojable con Docker | Dependencia de un framework de terceros; hay que vigilar sus versiones | **Recomendado para el MVP** |
| CMS SaaS (Contentful, Sanity) | Cero mantenimiento del servidor | Costo mensual por usuario y por volumen; datos fuera de la infraestructura del club | Alternativa si no hay quien opere servidores |

### Decisiones por componente

- **Frontend:** React con TypeScript sobre un framework con renderizado en servidor y regeneración incremental (p. ej. Next.js). Las páginas se regeneran cuando el CMS publica un cambio, mediante un webhook. Justificación: SEO, velocidad y tolerancia a picos.
- **Backend de contenido:** CMS headless con colecciones para cada entidad del núcleo. Expone API REST o GraphQL de solo lectura al frontend y API autenticada al panel.
- **Organización modular:** cada módulo funcional (A–J) tiene sus colecciones, sus páginas y sus componentes en carpetas propias; los módulos se comunican solo por las entidades del núcleo.
- **Base de datos:** Supabase, que es PostgreSQL gestionado. Los datos del club son relacionales (jugador–temporada–partido–competición) y el equipo ya conoce PostgreSQL; Supabase añade panel de datos, copias automáticas y, para la versión 3, autenticación de hinchas. El CMS se conecta a Supabase como a cualquier PostgreSQL, así que migrar después a un PostgreSQL propio sigue siendo posible. Producción va en el plan Pro (25 USD al mes): el plan gratuito no incluye copias automáticas y pausa el proyecto tras una semana de poca actividad. Además, una exportación semanal de la base fuera de Supabase.
- **Imágenes:** disco del servidor, en un volumen persistente de Docker, servidas a través de la CDN. Al subir una foto se generan tamaños responsivos en WebP/AVIF; el redactor nunca prepara una imagen "para web" a mano. El CMS guarda los archivos a través de un adaptador de almacenamiento, de modo que pasar más adelante a S3, Cloudflare R2 o Supabase Storage sea un cambio de configuración y una copia de archivos, sin tocar el contenido. Limitaciones aceptadas mientras tanto: una sola instancia del CMS, alerta de espacio en disco y la carpeta de medios incluida en el respaldo diario fuera del servidor.
- **Videos:** alojados en el canal de YouTube del club e insertados con carga diferida. El sitio no aloja ni transcodifica video en el MVP.
- **Usuarios y permisos:** control de acceso por roles en el CMS. Roles iniciales: Administrador, Editor jefe, Redactor, Fotógrafo, Gestor deportivo (partidos y plantilla), Comercial (patrocinadores). El público no tiene cuentas en el MVP.
- **Seguridad:** HTTPS obligatorio, segundo factor para cuentas del panel, panel en un subdominio separado, límite de intentos de acceso, cabeceras de seguridad (CSP, HSTS), protección anti-bots en formularios, secretos fuera del repositorio, dependencias revisadas en cada despliegue y registro de quién publicó qué. Tratamiento de datos personales conforme a la LOPDP de Ecuador.
- **Infraestructura:** contenedores Docker. La base de datos vive en Supabase y el CMS, con su carpeta de medios, en un VPS con Docker Compose. Opción A: frontend en una plataforma gestionada. Opción B: frontend en el mismo VPS, todo detrás de Cloudflare. Se decide según presupuesto y quién operará el servidor.
- **Entornos:** desarrollo local, staging (vista previa para el club) y producción, con despliegue automático desde la rama principal.

### Integraciones externas

| Servicio | Uso | Etapa |
| --- | --- | --- |
| YouTube | Videos, resúmenes, ruedas de prensa | MVP |
| Instagram, Facebook, TikTok, X | Enlaces, inserción de publicaciones y botones de compartir | MVP |
| Analítica (GA4 o Plausible) | Tráfico, contenido más visto, origen de visitas | MVP |
| Google Search Console | Indexación y rendimiento en búsqueda | MVP |
| Correo transaccional | Formularios de contacto y patrocinio | MVP |
| Mapas | Ubicación del estadio y puntos de venta | MVP |
| Proveedor de datos deportivos por API | Tabla y resultados automáticos; evaluar primero si cubre la categoría del club | Versión 2 |
| Pasarela de pago local (p. ej. Payphone, Kushki o Datafast) | Tienda, entradas y cuotas de socio | Versión 3 |
| Notificaciones push y canal de WhatsApp | Avisos de partido y goles | Versión 2 |

### Rendimiento y SEO

- Metas de Core Web Vitals: LCP menor a 2,5 s, INP menor a 200 ms, CLS menor a 0,1 en móvil.
- Páginas pre-renderizadas y servidas desde CDN; imágenes con tamaños declarados y carga diferida; fuentes autoalojadas y limitadas a 2 familias.
- URLs legibles y estables: /noticias/2027/02/titulo-de-la-noticia, /equipo/jugadores/nombre-apellido, /partidos/2027/azogues-vs-rival.
- Metadatos y Open Graph por página para que cada enlace compartido muestre imagen y título correctos.
- Datos estructurados schema.org: SportsTeam para el club, Person para jugadores, SportsEvent para partidos, NewsArticle para noticias.
- Sitemap XML generado automáticamente, robots.txt y canonical en cada página.

## Sitemap y navegación

El menú principal tiene 7 entradas: Club, Equipo, Partidos, Noticias, Multimedia, Cantera y Afición; Patrocinadores, Contacto y Sala de prensa viven en el pie y en la barra superior. Ninguna página queda a más de 3 clics de la portada.

### Árbol de páginas

- **Inicio** `/` — próximo partido, último resultado, noticias, mini tabla, galería reciente, accesos rápidos, patrocinadores.
- **Club** `/club`
  - Historia `/club/historia` — línea de tiempo 2005–hoy, palmarés, figuras.
  - Identidad `/club/identidad` — escudo, colores, himno, apodo y su origen.
  - Misión y visión `/club/mision-vision`
  - Directiva `/club/directiva` — organigrama y fichas de directivos.
  - Instalaciones `/club/instalaciones` — estadio Jorge Andrade Cantos, complejo de entrenamiento, cómo llegar.
  - Contacto `/club/contacto` — formulario, correos por área, mapa, horarios.
- **Equipo** `/equipo`
  - Plantilla `/equipo/plantilla` — jugadores por posición, filtro por temporada.
  - Ficha de jugador `/equipo/jugadores/[nombre]` — datos, estadísticas, galería, noticias relacionadas.
  - Cuerpo técnico `/equipo/cuerpo-tecnico` y ficha individual.
  - Cuerpo médico `/equipo/cuerpo-medico`
  - Estadísticas `/equipo/estadisticas` — goleadores, minutos, tarjetas de la temporada.
- **Partidos** `/partidos`
  - Calendario `/partidos/calendario` — próximos encuentros por mes.
  - Resultados `/partidos/resultados` — partidos jugados, filtro por competición.
  - Detalle de partido `/partidos/[temporada]/[slug]` — previa, alineaciones, goles, estadísticas, crónica, galería, video.
  - Tabla de posiciones `/partidos/tabla` — por competición y fase.
  - Competiciones `/partidos/competiciones/[slug]` — formato, fases, reglamento.
- **Noticias** `/noticias`
  - Listado con filtros por categoría (Institucional, Primer equipo, Cantera, Fichajes, Comunicados) y etiquetas.
  - Detalle de noticia `/noticias/[año]/[mes]/[slug]` — cuerpo, galería, compartir, noticias relacionadas.
  - Comunicados oficiales `/noticias/comunicados`
- **Multimedia** `/multimedia`
  - Galerías `/multimedia/galerias` y detalle de galería.
  - Videos `/multimedia/videos` — resúmenes, entrevistas, ruedas de prensa, institucional.
- **Cantera** `/cantera`
  - Categorías `/cantera/[categoria]` — sub-12 a sub-19 o las que el club tenga, entrenadores, horarios.
  - Proceso formativo `/cantera/formacion` — metodología e inscripciones.
- **Afición** `/aficion`
  - Entradas `/aficion/entradas` — precios, puntos de venta, normas del estadio.
  - Hinchas `/aficion/hinchas` — barras y peñas reconocidas, código de conducta.
  - Tienda `/aficion/tienda` — catálogo de productos oficiales (compra en versión 3).
  - Redes sociales `/aficion/redes`
- **Patrocinadores** `/patrocinadores` — logos por nivel y página "Patrocina al club" con formulario.
- **Sala de prensa** `/prensa` — comunicados, kit de prensa y fotos oficiales descargables, acreditaciones.
- **Legales** — privacidad, términos de uso, cookies.
- **Panel administrativo** `admin.dominio` — subdominio separado, sin enlace público.

### Relaciones entre páginas

- Cada jugador enlaza a los partidos en que jugó y a las noticias que lo etiquetan; cada noticia enlaza a los jugadores y al partido que menciona.
- Cada partido enlaza a su competición, a la tabla, a su galería y a su video.
- El bloque de próximo partido aparece en Inicio, Partidos y Entradas con la misma fuente de datos.

### Navegación en móvil

- Barra inferior fija con 4 accesos: Inicio, Partidos, Noticias, Equipo; el resto en un menú lateral.
- El bloque de próximo partido se mantiene visible como tarjeta compacta al inicio de la portada.
- Objetivos táctiles de al menos 44 × 44 px; tablas de posiciones con columna del equipo fija y desplazamiento horizontal.
- Búsqueda global (noticias, jugadores, partidos) en la cabecera.

## Diseño y experiencia de usuario

La propuesta visual se apoya en tres elementos propios del club: sus colores oficiales, el guacamayo como símbolo y la ciudad de Azogues como escenario. Antes de diseñar pantallas se debe producir un mini manual de marca digital, porque hoy no hay una fuente pública fiable de colores y tipografías oficiales.

### Identidad visual

- **Colores oficiales:** tomarlos del escudo y del uniforme vigentes, validados por la directiva, con sus valores HEX y la versión para fondo oscuro. Se usa el color principal en cabecera y acentos, el secundario en botones y etiquetas, y neutros (blanco, gris carbón) para el 70 % de la superficie.
- **Contraste:** cada combinación de texto y fondo debe cumplir WCAG 2.2 AA (4,5:1 para texto normal). Si un color institucional no cumple, se usa solo en superficies grandes, nunca en texto pequeño.
- **Tipografía:** una familia condensada y fuerte para titulares, dorsales y marcadores, y una sans serif legible para el cuerpo. Máximo 2 familias, autoalojadas.
- **Elementos gráficos:** plumaje del guacamayo como textura o patrón de fondo, líneas diagonales inspiradas en el campo y fotografía real del estadio y la hinchada. Evitar imágenes de stock.
- **Escudo:** versión completa, versión simplificada para favicon e icono de app, y versión monocroma.

### Componentes clave

| Componente | Contenido | Criterio de diseño |
| --- | --- | --- |
| Tarjeta de próximo partido | Escudos, rival, competición, fecha, hora, estadio, cuenta regresiva, botón de entradas | Es el componente más visto: legible en 1 segundo, hora en formato 24 h con zona horaria |
| Tarjeta de resultado | Escudos, marcador grande, goleadores, enlace a la crónica | Color de estado: victoria, empate, derrota, sin depender solo del color |
| Tarjeta de jugador | Foto recortada, dorsal grande, nombre, posición | Misma iluminación y fondo en todo el plantel; foto de respaldo si falta |
| Ficha de jugador | Cabecera con foto y dorsal, datos personales, estadísticas de temporada, galería, noticias | Estadísticas en cifras grandes; datos sensibles (fecha de nacimiento de menores) ocultos |
| Tarjeta de noticia | Imagen 16:9, categoría con color, título, fecha | Titular de máximo 3 líneas; imagen con texto alternativo obligatorio |
| Tabla de posiciones | Posición, equipo, PJ, G, E, P, GF, GC, DG, Pts | Fila del Deportivo Azogues resaltada; versión compacta en portada |
| Galería | Rejilla de miniaturas y visor a pantalla completa | Gestos de deslizar en móvil, crédito del fotógrafo, descarga en sala de prensa |
| Franja de patrocinadores | Logos por nivel | Logos monocromos homogéneos y a color al pasar el cursor |

### Responsive y experiencia móvil

- Diseño móvil primero con 3 puntos de quiebre: móvil (hasta 640 px), tableta (641–1024 px) y escritorio (desde 1025 px).
- Rejillas que pasan de 3–4 columnas en escritorio a 1–2 en móvil; ninguna información se oculta en móvil, solo se reordena.
- Peso objetivo de la portada en móvil: menos de 1 MB en la primera carga.

### Accesibilidad

- Cumplimiento WCAG 2.2 nivel AA como requisito de aceptación de cada página.
- Navegación completa con teclado, foco visible y enlace "saltar al contenido".
- Texto alternativo obligatorio en el panel antes de publicar una imagen.
- Subtítulos en los videos propios publicados en YouTube.
- Estructura semántica de encabezados y tablas con encabezados declarados.

### Sentido de pertenencia

- Fotografía de hinchas y de la ciudad en la portada y en Historia, no solo del primer equipo.
- Sección de historia con nombres de jugadores y dirigentes que marcaron etapas del club.
- Mensajes del club en primera persona plural ("nuestro equipo", "nuestra cantera").

## Plan de trabajo por fases

El MVP se entrega en 12 semanas en 5 fases solapadas y cubre los módulos A–J en su versión esencial; después siguen 3 versiones que agregan datos deportivos avanzados, monetización y app. La ruta crítica es el manual de marca y la sesión de fotos del plantel: sin ellos no hay diseño final ni contenido de lanzamiento.

| Fase | Semanas / meses | Prioridad | Resultado principal |
| --- | --- | --- | --- |
| F0. Descubrimiento y marca | Semanas 1–2 | Crítica | Requisitos validados y manual de marca digital |
| F1. Diseño UX/UI | Semanas 2–5 | Crítica | Wireframes y diseño final aprobados |
| F2. Base técnica y modelo de datos | Semanas 3–5 | Crítica | Repositorio, entornos, CMS y modelo de datos |
| F3. Desarrollo de módulos | Semanas 5–10 | Crítica | Módulos A–J funcionando en staging |
| F4. Contenido, pruebas y lanzamiento | Semanas 9–12 | Crítica | Sitio en producción con contenido real |
| V2. Centro de partidos y comunidad | Meses 4–6 | Alta | Datos en vivo, notificaciones, boletín |
| V3. Socios y comercio | Meses 7–12 | Media | Registro, carnet, tienda y entradas en línea |
| V4. Plataforma ampliada | Desde el mes 12 | Baja | App móvil, contenido exclusivo, multilingüe |

### MVP — Producto mínimo viable

**F0. Descubrimiento y marca**

- Objetivo: acordar con el club qué se publica, quién lo publica y cómo se ve.
- Actividades: entrevistas con directiva, prensa y área deportiva; inventario de contenido existente (fotos, historia, logos); manual de marca digital; definición de roles editoriales; registro del dominio y cuentas de servicios.
- Módulos: todos (definición).
- Dependencias: disponibilidad de la directiva y del archivo histórico.
- Entregables: documento de requisitos firmado, manual de marca digital, inventario de contenido, matriz de roles y permisos.

**F1. Diseño UX/UI**

- Objetivo: tener todas las pantallas del MVP aprobadas antes de desarrollar sus vistas.
- Actividades: arquitectura de información, wireframes móviles y de escritorio, prototipo navegable, pruebas con 5–8 hinchas, diseño final y librería de componentes.
- Módulos: A–I.
- Dependencias: manual de marca (F0).
- Entregables: prototipo navegable, diseño final por pantalla, sistema de diseño (colores, tipografía, componentes).

**F2. Base técnica y modelo de datos**

- Objetivo: dejar lista la infraestructura para que el desarrollo de módulos sea paralelo.
- Actividades: repositorio y convenciones, entornos local, staging y producción, proyecto en Supabase, CMS con colecciones del núcleo, carpeta de medios en disco con respaldo, CDN, integración y despliegue continuos, copias de seguridad.
- Módulos: J y núcleo de datos.
- Dependencias: decisiones de arquitectura aprobadas; requisitos de F0.
- Entregables: entorno de staging operativo, modelo de datos documentado, panel con roles configurados.

**F3. Desarrollo de módulos**

- Objetivo: construir el MVP de cada módulo en el orden en que se necesita su contenido.
- Actividades, en este orden: 1) Noticias (E) y Primer equipo (C); 2) Partidos y tabla (D); 3) Portada (A), que reúne los anteriores; 4) Institucional (B), Multimedia (F), Cantera (G), Afición (H) y Patrocinadores (I); 5) SEO, analítica y formularios.
- Módulos: A–J.
- Dependencias: diseño aprobado (F1) y base técnica (F2).
- Entregables: módulos en staging, revisión del club por módulo, manual de uso del panel.

**F4. Contenido, pruebas y lanzamiento**

- Objetivo: lanzar con el sitio completo y el equipo del club publicando por sí mismo.
- Actividades: carga de plantilla, calendario, historia y 15–20 noticias; capacitación del equipo de prensa; pruebas funcionales, de rendimiento, accesibilidad y seguridad; pruebas en dispositivos reales; plan de redirecciones si existe un dominio anterior; lanzamiento coordinado con redes.
- Módulos: todos.
- Dependencias: módulos terminados (F3) y sesión de fotos del plantel.
- Entregables: sitio en producción, informe de pruebas, capacitación realizada, plan de soporte del primer mes.

**Criterios para dar por cerrado el MVP:** todas las páginas del sitemap publicadas con contenido real, Core Web Vitals en verde en móvil, WCAG 2.2 AA sin errores críticos, y el club ha publicado al menos 2 partidos completos (previa, resultado, crónica, galería) sin ayuda del equipo de desarrollo.

### Versiones posteriores

**V2. Centro de partidos y comunidad (meses 4–6)**

- Objetivo: convertir el día de partido en la principal razón de visita.
- Actividades: minuto a minuto cargado desde el panel, estadísticas avanzadas por jugador y partido, integración con proveedor de datos si cubre la categoría, notificaciones push web, boletín por correo, histórico de temporadas.
- Módulos: C, D, E, H, J.
- Dependencias: MVP estable y uso real del panel durante una temporada.
- Entregables: centro de partidos en vivo, suscripciones a avisos, estadísticas ampliadas.

**V3. Socios y comercio (meses 7–12)**

- Objetivo: generar ingresos directos y una base de hinchas identificados.
- Actividades: servicio transaccional independiente (por ejemplo NestJS sobre Supabase, en un esquema o proyecto separado del contenido) para cuentas, pedidos y pagos; registro de hinchas; carnet digital de socio con código QR; tienda en línea; venta de entradas; pasarela de pago local; políticas de privacidad y términos de venta.
- Módulos: H y nuevo módulo de socios y comercio.
- Dependencias: acuerdos con proveedor de pagos y con la administración del estadio; decisión del club sobre el modelo de membresía.
- Entregables: tienda y venta de entradas operativas, carnet digital, panel de pedidos.

**V4. Plataforma ampliada (desde el mes 12)**

- Objetivo: extender el alcance más allá de la web.
- Actividades: aplicación móvil que consume la misma API, contenido exclusivo para socios, transmisiones si los derechos lo permiten, comunidad digital moderada, versión en inglés.
- Módulos: todos.
- Dependencias: base de socios de V3 y presupuesto anual de contenido.
- Entregables: app publicada en tiendas, zona exclusiva, sitio bilingüe.

## Estructura de carpetas y repositorio

Se propone un monorepositorio con aplicaciones separadas y paquetes compartidos, de modo que el frontend, el CMS y el futuro servicio transaccional compartan tipos, validaciones y configuración sin duplicarlos. Dentro de cada aplicación, el código se agrupa por módulo funcional y no por tipo de archivo.

```
deportivo-azogues/
├── apps/
│   ├── web/                     # Sitio público (frontend)
│   │   ├── app/                 # Rutas y páginas según el sitemap
│   │   ├── modules/             # Un directorio por módulo funcional
│   │   │   ├── home/            # A. Portal principal
│   │   │   ├── club/            # B. Institucional
│   │   │   ├── team/            # C. Primer equipo
│   │   │   ├── matches/         # D. Competencias y partidos
│   │   │   ├── news/            # E. Noticias
│   │   │   ├── media/           # F. Multimedia
│   │   │   ├── academy/         # G. Categorías formativas
│   │   │   ├── fans/            # H. Aficionados
│   │   │   └── sponsors/        # I. Patrocinadores
│   │   ├── components/          # Componentes de presentación propios del sitio
│   │   ├── lib/                 # Cliente de la API de contenido, SEO, analítica
│   │   └── public/              # Favicon, manifest, robots
│   ├── cms/                     # J. Administración y API de contenido
│   │   ├── collections/         # Modelos por módulo: noticias, personas, partidos…
│   │   ├── access/              # Roles y reglas de permisos
│   │   ├── hooks/               # Webhooks de publicación y regeneración
│   │   └── migrations/          # Migraciones de base de datos versionadas
│   └── commerce-api/            # V3: servicio transaccional (socios, tienda, entradas)
├── packages/
│   ├── ui/                      # Sistema de diseño: tokens y componentes base
│   ├── domain/                  # Tipos y reglas del núcleo: persona, partido, temporada
│   ├── validation/              # Esquemas de validación compartidos
│   └── config/                  # Configuración común de lint, formato y TypeScript
├── assets/
│   ├── brand/                   # Escudo, logos, tipografías, manual de marca
│   └── seed/                    # Imágenes y datos de ejemplo para desarrollo
├── infra/
│   ├── docker/                  # Definiciones de contenedores por servicio
│   ├── environments/            # Variables de ejemplo por entorno (sin secretos)
│   └── backups/                 # Política y procedimientos de copias
├── tests/
│   ├── e2e/                     # Recorridos completos del usuario
│   ├── accessibility/           # Pruebas automáticas WCAG
│   └── performance/             # Presupuestos de rendimiento
├── docs/
│   ├── architecture/            # Decisiones de arquitectura (ADR) y diagramas
│   ├── content-model/           # Diccionario de datos y relaciones
│   ├── editorial-guide/         # Manual de uso del panel para el club
│   └── runbooks/                # Despliegue, restauración, incidentes
└── .github/                     # Flujos de integración y despliegue
```

| Sección | Responsabilidad |
| --- | --- |
| apps/web | Todo lo que ve el público; solo lee contenido y nunca escribe en la base de datos |
| apps/cms | Panel administrativo, permisos, modelo de datos y API de contenido |
| apps/commerce-api | Pagos y datos personales de socios, aislados del contenido; se crea en V3 |
| packages | Código compartido entre aplicaciones; un cambio aquí se prueba en todas |
| assets | Recursos de marca fuente; las fotos de producción viven en la carpeta de medios del servidor, no en el repositorio |
| infra | Contenedores, entornos y copias de seguridad reproducibles |
| tests | Pruebas transversales; las unitarias viven junto a cada módulo |
| docs | Decisiones, modelo de datos y manuales que permiten relevar al equipo |

## Funcionalidades futuras

Las funciones futuras se ordenan por valor para el hincha frente a esfuerzo y dependencia de terceros; las de comercio esperan a que exista una base de hinchas registrados y acuerdos de pago.

| Funcionalidad | Valor para el club | Requisito previo | Versión |
| --- | --- | --- | --- |
| Notificaciones de partidos y goles | Retención el día de partido | Centro de partidos en vivo | V2 |
| Estadísticas deportivas avanzadas | Contenido diferencial para medios e hinchas | Carga sistemática de eventos o proveedor de datos | V2 |
| Integración ampliada con redes sociales | Alcance; publicar una vez y replicar | Cuentas oficiales verificadas | V2 |
| Registro de aficionados | Base de datos propia de hinchas | Política de privacidad conforme a la LOPDP | V3 |
| Carnet digital de socio | Ingreso recurrente y control de acceso | Registro y modelo de membresía | V3 |
| Tienda oficial en línea | Ingresos por merchandising | Pasarela de pago, inventario y logística | V3 |
| Venta de entradas en línea | Menos filas, datos de asistencia | Acuerdo con la administración del estadio y control de acceso | V3 |
| Aplicación móvil | Presencia diaria en el teléfono | API estable y base de socios | V4 |
| Transmisiones y contenido exclusivo | Ingresos por suscripción | Derechos audiovisuales de la competición | V4 |
| Comunidad digital de aficionados | Pertenencia y participación | Moderación y normas de convivencia | V4 |
| Sitio en inglés | Hinchas migrantes y medios externos | Contenido traducido de forma sostenible | V4 |

## Riesgos, decisiones pendientes y siguientes pasos

El mayor riesgo no es técnico sino de contenido: un sitio sin actualizaciones el día de partido pierde a la audiencia en semanas.

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| El club no publica con regularidad | Sitio desactualizado y pérdida de confianza | Responsable editorial nombrado, plantillas de publicación por partido y capacitación |
| Situación institucional o de categoría cambia | Contenido de competición desalineado | Modelo de datos independiente de la categoría; historia con etapas |
| Falta de fotos oficiales de calidad | Diseño pobre en plantilla y portada | Sesión de fotos al inicio de cada temporada incluida en el plan |
| Datos de menores en formativas | Incumplimiento legal | Consentimiento escrito y publicación mínima de datos |
| Dependencia de una sola persona técnica | Sitio sin mantenimiento | Documentación en docs/, servicios gestionados y contrato de soporte |

### Decisiones que debe tomar el club antes de F1

- [ ] Confirmar la situación institucional actual, la razón social y la categoría en la que compite el club.
- [ ] Entregar escudo vectorial, colores oficiales y, si existe, manual de marca.
- [ ] Elegir el dominio oficial y verificar su disponibilidad.
- [ ] Nombrar al responsable editorial y a los usuarios del panel.
- [ ] Aprobar el presupuesto de infraestructura: VPS para el CMS y los medios, y plan Pro de Supabase.
- [ ] Definir quién custodia el archivo histórico (fotos, resultados, planteles desde 2005).

### Siguientes pasos

1. Revisar este documento con la directiva y registrar los cambios aquí mismo.
2. Agendar el taller de descubrimiento (F0) y la sesión de fotos del plantel.
3. Preparar wireframes de baja fidelidad de Inicio, Plantilla, Detalle de partido y Noticia.

### Fuentes

- [Deportivo Azogues — Wikipedia](https://en.wikipedia.org/wiki/Deportivo_Azogues)
- [Estadio Jorge Andrade — Wikipedia](https://en.wikipedia.org/wiki/Estadio_Jorge_Andrade)
- [El Universo: descenso de la Serie A en 2008](https://www.eluniverso.com/2008/09/27/0001/15/5913A8BD8E394AB1A2D343EA08EAA416.html)
