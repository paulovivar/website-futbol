import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, PageHeader, SectionHeading } from "@azogues/ui";
import { getLastResult, getNextMatch, getStandings, listMatches } from "@/lib/content/repository";
import { MatchCard } from "@/modules/matches/match-card";
import { NextMatch } from "@/modules/matches/next-match";
import { StandingsTable } from "@/modules/matches/standings-table";

// Día de partido: los resultados cambian rápido.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Partidos",
  description: "Próximo partido, resultados, calendario y tabla de posiciones del Deportivo Azogues.",
  alternates: { canonical: "/partidos" },
};

function ViewAll({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-brand">
      {children}
    </Link>
  );
}

export default async function PartidosPage() {
  const [next, last, upcoming, results, tables] = await Promise.all([
    getNextMatch(),
    getLastResult(),
    listMatches({ kind: "upcoming", limit: 4 }),
    listMatches({ kind: "results", limit: 3 }),
    getStandings(),
  ]);
  const laterMatches = upcoming.filter((m) => m.href !== next?.href).slice(0, 3);
  const mainTable = tables[0];

  return (
    <>
      <PageHeader eyebrow="Primer equipo" title="Partidos" />
      <Container className="grid grid-cols-1 gap-12 py-10">
        {next ? <NextMatch match={next} /> : <EmptyState title="Aún no hay un próximo partido confirmado" />}

        <div className="grid grid-cols-1 gap-12 desktop:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="grid grid-cols-1 content-start gap-12">
            {last ? (
              <section aria-labelledby="ultimo-resultado">
                <SectionHeading id="ultimo-resultado" action={<ViewAll href="/partidos/resultados">Todos los resultados</ViewAll>}>
                  Último resultado
                </SectionHeading>
                <MatchCard match={last} />
              </section>
            ) : null}

            {laterMatches.length > 0 ? (
              <section aria-labelledby="proximos">
                <SectionHeading id="proximos" action={<ViewAll href="/partidos/calendario">Calendario completo</ViewAll>}>
                  Después
                </SectionHeading>
                <ul className="grid grid-cols-1 gap-3">
                  {laterMatches.map((m) => (
                    <li key={m.href}>
                      <MatchCard match={m} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {results.length > 1 ? (
              <section aria-labelledby="resultados-recientes">
                <SectionHeading id="resultados-recientes">Resultados recientes</SectionHeading>
                <ul className="grid grid-cols-1 gap-3">
                  {results.slice(1).map((m) => (
                    <li key={m.href}>
                      <MatchCard match={m} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          {mainTable ? (
            <section aria-labelledby="tabla-resumen" className="content-start">
              <SectionHeading id="tabla-resumen" action={<ViewAll href="/partidos/tabla">Tabla completa</ViewAll>}>
                Posiciones
              </SectionHeading>
              <p className="mb-3 text-sm text-muted">
                {mainTable.competition.name} · {mainTable.phase.name}
              </p>
              <StandingsTable table={mainTable} compact captionId="tabla-resumen-caption" />
            </section>
          ) : null}
        </div>
      </Container>
    </>
  );
}
