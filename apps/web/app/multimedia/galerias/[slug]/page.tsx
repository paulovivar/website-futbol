import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, EmptyState, PageHeader } from "@azogues/ui";
import { allGallerySlugs, getGallery } from "@/lib/content/repository";
import { formatPlainDate } from "@/lib/format";
import { GalleryViewer } from "@/modules/media/gallery-viewer";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await allGallerySlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const gallery = await getGallery(slug);
  if (!gallery) return {};
  return {
    title: gallery.title,
    description: `Galería de fotos: ${gallery.title}.`,
    alternates: { canonical: gallery.href },
  };
}

export default async function GaleriaPage({ params }: { params: Params }) {
  const { slug } = await params;
  const gallery = await getGallery(slug);
  if (!gallery) notFound();

  return (
    <>
      <PageHeader eyebrow="Galería" title={gallery.title} description={gallery.date ? formatPlainDate(gallery.date) : undefined}>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          {gallery.relatedMatch ? (
            <Link href={gallery.relatedMatch.href} className="font-semibold text-accent">
              Ver el partido
            </Link>
          ) : null}
          <Link href="/multimedia/galerias" className="font-semibold text-white">
            Todas las galerías
          </Link>
        </p>
      </PageHeader>
      <Container className="py-10">
        {gallery.photos.length === 0 ? (
          <EmptyState title="Esta galería aún no tiene fotos" />
        ) : (
          <>
            <h2 className="sr-only">Fotos</h2>
            <GalleryViewer title={gallery.title} photos={gallery.photos} />
          </>
        )}
      </Container>
    </>
  );
}
