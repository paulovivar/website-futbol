import type { Metadata } from "next";
import { SquadView } from "@/modules/team/squad-view";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Plantilla",
  description: "Jugadores del primer equipo del Deportivo Azogues por posición y dorsal.",
  alternates: { canonical: "/equipo/plantilla" },
};

export default function PlantillaPage() {
  return <SquadView />;
}
