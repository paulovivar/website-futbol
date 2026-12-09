import Link from "next/link";
import { Container, EmptyState, PageHeader, cx } from "@azogues/ui";
import { getCompetitions, getCurrentSeason, listMatches } from "@/lib/content/repository";
import { MatchList } from "./match-list";

export function resultsHref(competitionSlug: string | null): string {
  return competitionSlug ? `/partidos/resultados/${competitionSlug}` : "/partidos/resultados";
}

/** Resultados de la temporada vigente, con filtro por competición (solo si hay más de una). */
export async function ResultsView({ competitionSlug }: { competitionSlug: string | null }) {
  const [season, competitions, matches] = await Promise.all([
    getCurrentSeason(),
    getCompetitions(),
    listMatches({ kind: "results", competitionSlug: competitionSlug ?? undefined }),
  ]);
  const active = competitions.find((c) => c.slug === competitionSlug);
  const options = [{ slug: null, name: "Todas" }, ...competitions.map((c) => ({ slug: c.slug, name: c.name }))];

  return (
    <>
      <PageHeader eyebrow={`Temporada ${season?.name ?? ""}`.trim()} title={active ? `Resultados · ${active.name}` : "Resultados"}>
        {competitions.length > 1 ? (
          <nav aria-label="Competición">
            <ul className="flex flex-wrap gap-2">
              {options.map((o) => {
                const isActive = o.slug === competitionSlug;
                return (
                  <li key={o.slug ?? "todas"}>
                    <Link
                      href={resultsHref(o.slug)}
                      aria-current={isActive ? "page" : undefined}
                      className={cx(
                        "inline-flex min-h-11 items-center border-2 px-4 font-display text-sm font-semibold uppercase no-underline",
                        isActive ? "border-accent bg-accent text-ink" : "border-white/40 text-white hover:border-white",
                      )}
                    >
                      {o.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
      </PageHeader>
      <Container className="py-10">
        {matches.length === 0 ? <EmptyState title="Aún no se han jugado partidos esta temporada" /> : <MatchList matches={matches} />}
      </Container>
    </>
  );
}
