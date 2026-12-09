import type { Metadata } from "next";
import { StaffView } from "@/modules/team/staff-view";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Cuerpo médico",
  alternates: { canonical: "/equipo/cuerpo-medico" },
};

export default function CuerpoMedicoPage() {
  return <StaffView kind="medical" />;
}
