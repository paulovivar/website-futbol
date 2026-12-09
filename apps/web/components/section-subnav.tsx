"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container, cx } from "@azogues/ui";

export interface SubnavItem {
  href: string;
  label: string;
  /** Prefijos de ruta que marcan el ítem como activo. Sin ellos, solo coincide la ruta exacta. */
  match?: string[];
}

/** Submenú de sección (Equipo, Partidos…): franja de color bajo la cabecera, desplazable en móvil. */
export function SectionSubnav({ label, items }: { label: string; items: SubnavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="bg-brand">
      <Container>
        <ul className="-mx-4 flex overflow-x-auto px-4 tablet:mx-0 tablet:px-0">
          {items.map((item) => {
            const active = item.match ? item.match.some((m) => pathname.startsWith(m)) : pathname === item.href;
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
