import type { Metadata } from "next";
import { Container, EmptyState, MediaImage, PageHeader } from "@azogues/ui";
import { getProducts } from "@/lib/content/repository";
import { formatPrice } from "@/lib/format";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Tienda",
  description: "Productos oficiales del Deportivo Azogues y dónde comprarlos.",
  alternates: { canonical: "/aficion/tienda" },
};

/** Catálogo sin compra en línea (requisitos: la tienda en línea es de la versión 3). */
export default async function TiendaPage() {
  const products = await getProducts();
  return (
    <>
      <PageHeader eyebrow="Afición" title="Tienda" description="Productos oficiales. Por ahora se compran en persona; la tienda en línea llegará más adelante." />
      <Container className="py-10">
        {products.length === 0 ? (
          <EmptyState title="Pronto publicaremos el catálogo" />
        ) : (
          <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
            {products.map((p) => (
              <li key={p.slug}>
                <article className="flex h-full flex-col bg-white">
                  <MediaImage
                    url={p.image?.url ?? null}
                    alt={p.image?.alt || p.name}
                    ratio="1 / 1"
                    fallbackLabel="DA"
                    sizes="(min-width: 1025px) 33vw, (min-width: 641px) 50vw, 100vw"
                  />
                  <div className="flex flex-1 flex-col gap-2 border-t-4 border-brand p-4">
                    <h2 className="font-display text-2xl font-bold uppercase leading-tight">{p.name}</h2>
                    {p.description ? <p className="text-muted">{p.description}</p> : null}
                    <dl className="mt-auto grid grid-cols-1 gap-1 pt-2">
                      {p.referencePrice !== null ? (
                        <div className="flex items-baseline gap-2">
                          <dt className="text-sm text-muted">Precio referencial</dt>
                          <dd className="font-display text-2xl font-bold tabular-nums">{formatPrice(p.referencePrice)}</dd>
                        </div>
                      ) : null}
                      {p.whereToBuy ? (
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <dt className="text-sm text-muted">Dónde comprar</dt>
                          <dd className="font-semibold">{p.whereToBuy}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
