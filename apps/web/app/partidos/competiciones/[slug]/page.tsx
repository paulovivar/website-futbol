import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, PageHeader, SectionHeading } from "@azogues/ui";
import { RichText } from "@/components/rich-text";
import { getCompetition, getCompetitions, getStandings, listMatches } from "@/lib/content/repository";
import { MatchCard } from "@/modules/matches/match-card";
import { resultsHref } from "@/modules/matches/results-view";
import { StandingsTable } from "@/modules/matches/standings-table";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await getCompetitions()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const competition = await getCompetition(slug);
  if (!competition) return {};
  return {
    title: competition.name,
    description: `Formato, fases y reglamento de ${competition.name}.`,
    alternates: { canonical: `/partidos/competiciones/${slug}` },
  };
}

export default async function CompeticionPage({ params }: { params: Params }) {
  const { slug } = await params;
  const competition = await getCompetition(slug);
  if (!competition) notFound();

  const [tables, upcoming] = await Promise.all([
    getStandings({ competitionSlug: slug }),
    listMatches({ kind: "upcoming", competitionSlug: slug, limit: 2 }),
  ]);

  return (
    <>
      <PageHeader eyebrow={competition.category ?? "Competición"} title={competition.name} />
      <Container className="grid grid-cols-1 gap-12 py-10 desktop:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="grid grid-cols-1 content-start gap-10">
          <section aria-labelledby="formato">
            <SectionHeading id="formato">Formato</SectionHeading>
            {competition.phases.length > 0 ? (
              <dl className="divide-y divide-line bg-white">
                {competition.phases.map((p) => (
                  <div key={p.id} className="px-4 py-3">
                    <dt className="font-semibold">
                      {p.name} <span className="font-normal text-muted">· {p.seasonName}</span>
                    </dt>
                    <dd className="text-muted">{p.format ?? "Formato por confirmar"}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-muted">Formato por confirmar.</p>
            )}
          </section>

          {competition.regulations ? (
            <section aria-labelledby="reglamento">
              <SectionHeading id="reglamento">Reglamento</SectionHeading>
              <RichText value={competition.regulations} className="prose-club" />
            </section>
          ) : null}

          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={resultsHref(slug)} className="font-semibold text-brand">
              Resultados en esta competición
            </Link>
            <Link href="/partidos/calendario" className="font-semibold text-brand">
              Calendario
            </Link>
          </p>
        </div>

        <div className="grid grid-cols-1 content-start gap-10">
          {tables.map((table, i) => (
            <section key={table.phase.id} aria-labelledby={`tabla-${i}`}>
              <SectionHeading id={`tabla-${i}`}>{table.phase.name}</SectionHeading>
              <StandingsTable table={table} captionId={`tabla-${i}-caption`} />
            </section>
          ))}

          {upcoming.length > 0 ? (
            <section aria-labelledby="proximos">
              <SectionHeading id="proximos">Próximos partidos</SectionHeading>
              <ul className="grid grid-cols-1 gap-3">
                {upcoming.map((m) => (
                  <li key={m.href}>
                    <MatchCard match={m} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </Container>
    </>
  );
}
