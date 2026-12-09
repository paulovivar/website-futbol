import type { Metadata } from "next";
import { Container, EmptyState, PageHeader } from "@azogues/ui";
import { getAcademyCategories } from "@/lib/content/repository";
import { HubLinks } from "@/modules/pages/hub-links";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Cantera",
  description: "Categorías formativas del Deportivo Azogues: edades, horarios, entrenadores e inscripciones.",
  alternates: { canonical: "/cantera" },
};

function ages(min: number | null, max: number | null): string {
  if (min !== null && max !== null) return `De ${min} a ${max} años`;
  if (max !== null) return `Hasta ${max} años`;
  return "Edades por confirmar";
}

export default async function CanteraPage() {
  const categories = await getAcademyCategories();
  const links = [
    ...categories.map((c) => ({
      href: `/cantera/${c.slug}`,
      label: c.name,
      description: `${ages(c.minAge, c.maxAge)} · ${c.schedule.length} ${c.schedule.length === 1 ? "entrenamiento" : "entrenamientos"} por semana`,
    })),
    { href: "/cantera/formacion", label: "Proceso formativo", description: "Metodología y cómo inscribirse." },
  ];

  return (
    <>
      <PageHeader eyebrow="Formativas" title="Cantera" description="El futuro de los Guacamayos se entrena en Azogues." />
      <Container className="py-10">
        {categories.length === 0 ? <EmptyState title="Las categorías se publicarán pronto" /> : null}
        <h2 id="categorias" className="sr-only">
          Categorías y proceso formativo
        </h2>
        <HubLinks links={links} labelledBy="categorias" />
      </Container>
    </>
  );
}
