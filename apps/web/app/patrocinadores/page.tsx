import type { Metadata } from "next";
import Link from "next/link";
import { SPONSOR_TIER_LABEL, SPONSOR_TIER_ORDER } from "@azogues/domain";
import { Container, EmptyState, PageHeader, SectionHeading } from "@azogues/ui";
import { getSponsors } from "@/lib/content/repository";
import { SponsorLogo } from "@/modules/sponsors/sponsor-logo";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Patrocinadores",
  description: "Las empresas que acompañan al Deportivo Azogues.",
  alternates: { canonical: "/patrocinadores" },
};

const SIZE_BY_TIER = { principal: "lg", oficial: "md", colaborador: "sm" } as const;

export default async function PatrocinadoresPage() {
  const sponsors = await getSponsors();
  return (
    <>
      <PageHeader eyebrow="Socios comerciales" title="Patrocinadores" description="Las empresas que acompañan a los Guacamayos.">
        <Link
          href="/patrocinadores/patrocina"
          className="inline-flex min-h-11 items-center bg-accent px-4 font-display font-bold uppercase text-ink no-underline hover:bg-white"
        >
          Patrocina al club
        </Link>
      </PageHeader>
      <Container className="grid grid-cols-1 gap-12 py-10">
        {sponsors.length === 0 ? <EmptyState title="Pronto anunciaremos a nuestros patrocinadores" /> : null}
        {SPONSOR_TIER_ORDER.map((tier) => {
          const group = sponsors.filter((s) => s.tier === tier);
          if (group.length === 0) return null;
          return (
            <section key={tier} aria-labelledby={`nivel-${tier}`}>
              <SectionHeading id={`nivel-${tier}`}>{SPONSOR_TIER_LABEL[tier]}</SectionHeading>
              <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
                {group.map((s) => (
                  <li key={s.name} className="flex min-h-36 flex-col items-center justify-center gap-3 bg-white p-6 text-center">
                    <SponsorLogo sponsor={s} size={SIZE_BY_TIER[tier]} />
                    <p className="font-semibold">{s.name}</p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </Container>
    </>
  );
}
