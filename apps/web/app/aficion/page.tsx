import type { Metadata } from "next";
import { Container, PageHeader } from "@azogues/ui";
import { getNextMatch } from "@/lib/content/repository";
import { NextMatch } from "@/modules/matches/next-match";
import { HubLinks } from "@/modules/pages/hub-links";
import { AFICION_LINKS } from "@/modules/pages/sections";

// Lleva el próximo partido: misma frecuencia que /partidos.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Afición",
  description: "Entradas, hinchada, tienda y redes del Deportivo Azogues.",
  alternates: { canonical: "/aficion" },
};

export default async function AficionPage() {
  const next = await getNextMatch();
  return (
    <>
      <PageHeader eyebrow="Para la hinchada" title="Afición" description="Todo lo que necesitas para alentar a los Guacamayos." />
      <Container className="grid grid-cols-1 gap-12 py-10">
        <div>
          <h2 id="secciones-aficion" className="sr-only">
            Secciones para la afición
          </h2>
          <HubLinks links={AFICION_LINKS} labelledBy="secciones-aficion" />
        </div>
        {next ? <NextMatch match={next} /> : null}
      </Container>
    </>
  );
}
