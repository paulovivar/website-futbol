import type { Metadata } from "next";
import { Container, PageHeader } from "@azogues/ui";
import { HubLinks } from "@/modules/pages/hub-links";
import { CLUB_LINKS } from "@/modules/pages/sections";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "El club",
  description: "Historia, identidad, directiva e instalaciones del Deportivo Azogues.",
  alternates: { canonical: "/club" },
};

export default function ClubPage() {
  return (
    <>
      <PageHeader eyebrow="Deportivo Azogues" title="El club" description="Los Guacamayos de Azogues, en la provincia del Cañar, desde el 25 de mayo de 2005." />
      <Container className="py-10">
        <h2 id="secciones-club" className="sr-only">
          Secciones del club
        </h2>
        <HubLinks links={CLUB_LINKS} labelledBy="secciones-club" />
      </Container>
    </>
  );
}
