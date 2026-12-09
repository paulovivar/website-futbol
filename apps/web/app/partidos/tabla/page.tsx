import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, PageHeader, SectionHeading } from "@azogues/ui";
import { getCurrentSeason, getStandings } from "@/lib/content/repository";
import { StandingsTable } from "@/modules/matches/standings-table";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Tabla de posiciones",
  description: "Tabla de posiciones del Deportivo Azogues por competición y fase.",
  alternates: { canonical: "/partidos/tabla" },
};

export default async function TablaPage() {
  const [season, tables] = await Promise.all([getCurrentSeason(), getStandings()]);

  return (
    <>
      <PageHeader eyebrow={`Temporada ${season?.name ?? ""}`.trim()} title="Tabla de posiciones" />
      <Container className="grid grid-cols-1 gap-12 py-10">
        {tables.length === 0 ? (
          <EmptyState title="La tabla se publica tras la primera fecha" />
        ) : (
          tables.map((table, i) => {
            const id = `tabla-${i}`;
            return (
              <section key={table.phase.id} aria-labelledby={id}>
                <SectionHeading
                  id={id}
                  action={
                    <Link href={`/partidos/competiciones/${table.competition.slug}`} className="font-semibold text-brand">
                      Formato y reglamento
                    </Link>
                  }
                >
                  {table.phase.name}
                </SectionHeading>
                <p className="mb-3 text-muted">
                  {table.competition.name}
                  {table.phase.format ? ` · ${table.phase.format}` : ""}
                </p>
                <StandingsTable table={table} captionId={`${id}-caption`} />
              </section>
            );
          })
        )}

        {tables.length > 0 ? (
          <aside aria-labelledby="leyenda" className="text-sm text-muted">
            <h2 id="leyenda" className="font-semibold text-ink">
              Leyenda
            </h2>
            <p className="mt-1">
              PJ: partidos jugados · G: ganados · E: empatados · P: perdidos · GF: goles a favor · GC: goles en contra · DG: diferencia
              de goles · Pts: puntos. La fila resaltada es la del Deportivo Azogues.
            </p>
          </aside>
        ) : null}
      </Container>
    </>
  );
}
