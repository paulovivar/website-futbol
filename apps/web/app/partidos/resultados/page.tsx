import type { Metadata } from "next";
import { ResultsView } from "@/modules/matches/results-view";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Resultados",
  description: "Resultados de los partidos jugados por el Deportivo Azogues en la temporada.",
  alternates: { canonical: "/partidos/resultados" },
};

export default function ResultadosPage() {
  return <ResultsView competitionSlug={null} />;
}
