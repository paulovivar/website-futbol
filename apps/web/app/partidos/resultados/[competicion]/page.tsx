import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCompetition, getCompetitions } from "@/lib/content/repository";
import { ResultsView } from "@/modules/matches/results-view";

export const revalidate = 60;

type Params = Promise<{ competicion: string }>;

export async function generateStaticParams() {
  return (await getCompetitions()).map((c) => ({ competicion: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { competicion } = await params;
  const competition = await getCompetition(competicion);
  if (!competition) return {};
  return { title: `Resultados · ${competition.name}`, alternates: { canonical: `/partidos/resultados/${competicion}` } };
}

export default async function ResultadosCompeticionPage({ params }: { params: Params }) {
  const { competicion } = await params;
  if (!(await getCompetition(competicion))) notFound();
  return <ResultsView competitionSlug={competicion} />;
}
