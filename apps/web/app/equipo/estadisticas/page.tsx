import type { Metadata } from "next";
import { StatsView } from "@/modules/team/stats-view";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Estadísticas",
  description: "Goleadores, minutos y tarjetas del primer equipo del Deportivo Azogues.",
  alternates: { canonical: "/equipo/estadisticas" },
};

export default function EstadisticasPage() {
  return <StatsView />;
}
