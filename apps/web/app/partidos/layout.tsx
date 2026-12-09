import { SectionSubnav } from "@/components/section-subnav";

const ITEMS = [
  { href: "/partidos", label: "Resumen" },
  { href: "/partidos/calendario", label: "Calendario", match: ["/partidos/calendario"] },
  { href: "/partidos/resultados", label: "Resultados", match: ["/partidos/resultados"] },
  { href: "/partidos/tabla", label: "Tabla", match: ["/partidos/tabla"] },
  { href: "/partidos/competiciones", label: "Competiciones", match: ["/partidos/competiciones"] },
];

export default function PartidosLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SectionSubnav label="Partidos" items={ITEMS} />
      {children}
    </>
  );
}
