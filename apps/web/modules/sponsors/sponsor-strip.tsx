import Link from "next/link";
import { SPONSOR_TIER_ORDER, type Sponsor } from "@azogues/domain";
import { Container } from "@azogues/ui";
import { SponsorLogo } from "./sponsor-logo";

const SIZE_BY_TIER = { principal: "lg", oficial: "md", colaborador: "sm" } as const;

/**
 * Franja de patrocinadores sobre el pie, en todas las páginas (requisitos A e I).
 * Logos jerarquizados: el principal más grande. Sin carrusel.
 */
export function SponsorStrip({ sponsors }: { sponsors: Sponsor[] }) {
  // Sin patrocinadores, igual se deja el margen que el pie tenía antes.
  if (sponsors.length === 0) return <div aria-hidden="true" className="mt-16" />;
  return (
    <section aria-labelledby="franja-patrocinadores" className="mt-16 border-t border-line bg-white">
      <Container className="py-8">
        <div className="flex items-end justify-between gap-4">
          <h2 id="franja-patrocinadores" className="font-display text-sm font-semibold uppercase tracking-widest text-muted">
            Patrocinadores
          </h2>
          <Link href="/patrocinadores/patrocina" className="text-sm font-semibold text-brand">
            Patrocina al club
          </Link>
        </div>
        {SPONSOR_TIER_ORDER.map((tier) => {
          const group = sponsors.filter((s) => s.tier === tier);
          if (group.length === 0) return null;
          return (
            <ul key={tier} className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
              {group.map((s) => (
                <li key={s.name}>
                  <SponsorLogo sponsor={s} size={SIZE_BY_TIER[tier]} />
                </li>
              ))}
            </ul>
          );
        })}
      </Container>
    </section>
  );
}
