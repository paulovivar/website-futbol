import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, PageHeader, SectionHeading } from "@azogues/ui";
import { listGalleries, listVideos } from "@/lib/content/repository";
import { GalleryCard } from "@/modules/media/gallery-card";
import { VideoCard } from "@/modules/media/video-card";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Multimedia",
  description: "Galerías de fotos y videos del Deportivo Azogues.",
  alternates: { canonical: "/multimedia" },
};

export default async function MultimediaPage() {
  const [galleries, videos] = await Promise.all([listGalleries(3), listVideos(3)]);
  return (
    <>
      <PageHeader eyebrow="Deportivo Azogues" title="Multimedia" description="Fotos y videos de los Guacamayos." />
      <Container className="grid grid-cols-1 gap-14 py-10">
        {galleries.length === 0 && videos.length === 0 ? <EmptyState title="Pronto publicaremos fotos y videos" /> : null}
        {galleries.length > 0 ? (
          <section aria-labelledby="galerias-recientes">
            <SectionHeading
              id="galerias-recientes"
              action={
                <Link href="/multimedia/galerias" className="font-semibold text-brand">
                  Todas las galerías
                </Link>
              }
            >
              Galerías
            </SectionHeading>
            <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
              {galleries.map((g) => (
                <li key={g.slug}>
                  <GalleryCard gallery={g} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {videos.length > 0 ? (
          <section aria-labelledby="videos-recientes">
            <SectionHeading
              id="videos-recientes"
              action={
                <Link href="/multimedia/videos" className="font-semibold text-brand">
                  Todos los videos
                </Link>
              }
            >
              Videos
            </SectionHeading>
            <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
              {videos.map((v) => (
                <li key={v.slug}>
                  <VideoCard video={v} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>
    </>
  );
}
