"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container, cx } from "@azogues/ui";

const ITEMS = [
  { href: "/equipo/plantilla", label: "Plantilla", match: ["/equipo/plantilla", "/equipo/jugadores"] },
  { href: "/equipo/cuerpo-tecnico", label: "Cuerpo técnico", match: ["/equipo/cuerpo-tecnico"] },
  { href: "/equipo/cuerpo-medico", label: "Cuerpo médico", match: ["/equipo/cuerpo-medico"] },
  { href: "/equipo/estadisticas", label: "Estadísticas", match: ["/equipo/estadisticas"] },
];

export function TeamSubnav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primer equipo" className="bg-brand">
      <Container>
        <ul className="-mx-4 flex overflow-x-auto px-4 tablet:mx-0 tablet:px-0">
          {ITEMS.map((item) => {
            const active = item.match.some((m) => pathname.startsWith(m));
            return (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "inline-flex min-h-12 items-center border-b-4 px-4 font-display text-base font-semibold uppercase tracking-wide no-underline",
                    active ? "border-accent text-white" : "border-transparent text-white/85 hover:text-white",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </nav>
  );
}
