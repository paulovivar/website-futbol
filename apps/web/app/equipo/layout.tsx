import { SectionSubnav } from "@/components/section-subnav";

const ITEMS = [
  { href: "/equipo/plantilla", label: "Plantilla", match: ["/equipo/plantilla", "/equipo/jugadores"] },
  { href: "/equipo/cuerpo-tecnico", label: "Cuerpo técnico", match: ["/equipo/cuerpo-tecnico"] },
  { href: "/equipo/cuerpo-medico", label: "Cuerpo médico", match: ["/equipo/cuerpo-medico"] },
  { href: "/equipo/estadisticas", label: "Estadísticas", match: ["/equipo/estadisticas"] },
];

export default function EquipoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SectionSubnav label="Primer equipo" items={ITEMS} />
      {children}
    </>
  );
}
