import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getSeasons } from "@/lib/content/repository";
import { SquadView } from "@/modules/team/squad-view";

export const revalidate = 300;

type Params = Promise<{ temporada: string }>;

export async function generateStaticParams() {
  const seasons = await getSeasons();
  return seasons.filter((s) => !s.isCurrent).map((s) => ({ temporada: s.name }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { temporada } = await params;
  return { title: `Plantilla ${temporada}`, alternates: { canonical: `/equipo/plantilla/${temporada}` } };
}

export default async function PlantillaTemporadaPage({ params }: { params: Params }) {
  const { temporada } = await params;
  const season = (await getSeasons()).find((s) => s.name === temporada);
  if (!season) notFound();
  // La temporada vigente tiene una sola URL canónica.
  if (season.isCurrent) permanentRedirect("/equipo/plantilla");
  return <SquadView seasonName={temporada} />;
}
