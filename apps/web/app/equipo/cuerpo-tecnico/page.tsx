import type { Metadata } from "next";
import { StaffView } from "@/modules/team/staff-view";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Cuerpo técnico",
  alternates: { canonical: "/equipo/cuerpo-tecnico" },
};

export default function CuerpoTecnicoPage() {
  return <StaffView kind="technical" />;
}
