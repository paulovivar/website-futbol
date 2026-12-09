import Link from "next/link";
import { Container, EmptyState, SectionHeading } from "@azogues/ui";
import { getHome, getLastResult, getNextMatch, getSiteSettings, getStandings, listGalleries, listMatches, listPosts } from "@/lib/content/repository";
import { MatchStrip } from "@/modules/home/match-strip";
import { QuickLinks } from "@/modules/home/quick-links";
import { MatchCard } from "@/modules/matches/match-card";
import { GalleryCard } from "@/modules/media/gallery-card";
import { NextMatch } from "@/modules/matches/next-match";
import { StandingsTable } from "@/modules/matches/standings-table";
import { NewsCard } from "@/modules/news/news-card";

// Lleva datos de partido: misma frecuencia que /partidos.
export const revalidate = 60;

function ViewAll({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-brand">
      {children}
    </Link>
  );
}

/**
 * Portada (módulo A). Reúne E, C, D y F sin carruseles ni más de 10 bloques
 * (requisitos §Referentes). La franja de patrocinadores (I) la pone el layout
 * en todas las páginas.
 */
export default async function HomePage() {
  const [settings, home, next, last, results, tables, latest, galleries] = await Promise.all([
    getSiteSettings(),
    getHome(),
    getNextMatch(),
    getLastResult(),
    listMatches({ kind: "results", limit: 3 }),
    getStandings(),
    listPosts({ limit: 7 }),
    listGalleries(3),
  ]);
  const featured = home.featured;
  const grid = latest.filter((p) => p.slug !== featured?.slug).slice(0, 6);
  const table = tables[0];

  return (
    <>
      <h1 className="sr-only">{settings.site_name}: sitio oficial</h1>
      <MatchStrip last={last} next={next} />

      <Container className="grid grid-cols-1 gap-14 py-8 desktop:py-10">
        {featured ? (
          <section aria-labelledby="destacada">
            <h2 id="destacada" className="sr-only">
              Noticia destacada
            </h2>
            <NewsCard post={featured} featured headingLevel="h3" />
          </section>
        ) : (
          <EmptyState title="Aún no hay noticias publicadas" />
        )}

        {grid.length > 0 ? (
          <section aria-labelledby="ultimas">
            <SectionHeading id="ultimas" action={<ViewAll href="/noticias">Todas las noticias</ViewAll>}>
              Últimas noticias
            </SectionHeading>
            <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
              {grid.map((post) => (
                <li key={post.slug}>
                  <NewsCard post={post} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="grid grid-cols-1 gap-10 desktop:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {next ? <NextMatch match={next} /> : null}
          {table ? (
            <section aria-labelledby="mini-tabla">
              <SectionHeading id="mini-tabla" action={<ViewAll href="/partidos/tabla">Tabla completa</ViewAll>}>
                Posiciones
              </SectionHeading>
              <StandingsTable table={table} compact captionId="mini-tabla-caption" />
            </section>
          ) : null}
        </div>

        {results.length > 0 ? (
          <section aria-labelledby="resultados">
            <SectionHeading id="resultados" action={<ViewAll href="/partidos/resultados">Todos los resultados</ViewAll>}>
              Últimos resultados
            </SectionHeading>
            <ul className="grid grid-cols-1 gap-3 desktop:grid-cols-3">
              {results.map((m) => (
                <li key={m.href}>
                  <MatchCard match={m} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {galleries.length > 0 ? (
          <section aria-labelledby="galeria-reciente">
            <SectionHeading id="galeria-reciente" action={<ViewAll href="/multimedia/galerias">Todas las galerías</ViewAll>}>
              Galería reciente
            </SectionHeading>
            <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
              {galleries.map((g) => (
                <li key={g.slug}>
                  <GalleryCard gallery={g} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <QuickLinks links={home.quickLinks} />
      </Container>
    </>
  );
}
