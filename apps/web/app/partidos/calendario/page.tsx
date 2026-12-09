import type { Metadata } from "next";
import { Container, EmptyState, PageHeader } from "@azogues/ui";
import { getCurrentSeason, listMatches } from "@/lib/content/repository";
import { MatchList } from "@/modules/matches/match-list";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Calendario",
  description: "Próximos partidos del Deportivo Azogues, por mes, con fecha, hora de Ecuador y estadio.",
  alternates: { canonical: "/partidos/calendario" },
};

export default async function CalendarioPage() {
  const [season, matches] = await Promise.all([getCurrentSeason(), listMatches({ kind: "upcoming" })]);
  return (
    <>
      <PageHeader eyebrow={`Temporada ${season?.name ?? ""}`.trim()} title="Calendario" description="Todas las horas, en hora de Ecuador." />
      <Container className="py-10">
        {matches.length === 0 ? (
          <EmptyState title="No hay partidos programados">El calendario se publica en cuanto la federación confirma las fechas.</EmptyState>
        ) : (
          <MatchList matches={matches} />
        )}
      </Container>
    </>
  );
}
