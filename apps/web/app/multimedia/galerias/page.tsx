import type { Metadata } from "next";
import { Container, EmptyState, PageHeader } from "@azogues/ui";
import { listGalleries } from "@/lib/content/repository";
import { GalleryCard } from "@/modules/media/gallery-card";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Galerías",
  description: "Fotos de partidos, entrenamientos y la hinchada del Deportivo Azogues.",
  alternates: { canonical: "/multimedia/galerias" },
};

export default async function GaleriasPage() {
  const galleries = await listGalleries();
  return (
    <>
      <PageHeader eyebrow="Multimedia" title="Galerías" description="Fotos de partidos, entrenamientos y la hinchada." />
      <Container className="py-10">
        {galleries.length === 0 ? (
          <EmptyState title="Aún no hay galerías publicadas" />
        ) : (
          <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
            {galleries.map((g) => (
              <li key={g.slug}>
                <GalleryCard gallery={g} headingLevel="h2" />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
