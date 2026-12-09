import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHeader } from "@azogues/ui";
import { PageBlocks } from "@/components/page-blocks";
import { getPage } from "@/lib/content/repository";

/** Metadatos de una página editable; canonical = su ruta pública. */
export async function pageMetadata(slug: string): Promise<Metadata> {
  const page = await getPage(slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.seoDescription ?? undefined,
    alternates: { canonical: `/${slug}` },
  };
}

/**
 * Página editable de cms.pages con su cabecera. `children` se pinta debajo de
 * los bloques (p. ej. el próximo partido en Entradas o los datos de contacto).
 * Si la página no está publicada: 404.
 */
export async function ContentPage({ slug, eyebrow, children }: { slug: string; eyebrow: string; children?: React.ReactNode }) {
  const page = await getPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={page.title} description={page.seoDescription ?? undefined} />
      <Container className="grid grid-cols-1 gap-12 py-10">
        {page.blocks.length > 0 ? <PageBlocks blocks={page.blocks} /> : null}
        {children}
      </Container>
    </>
  );
}
