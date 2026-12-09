import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, PageHeader } from "@azogues/ui";
import { searchSite, type SearchGroup, type SearchResult } from "@/lib/content/search";

// Depende de ?q=: se genera en cada visita (los datos salen de la caché de 15 s).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buscar",
  // Las páginas de resultados no deben indexarse (contenido duplicado y spam de URLs).
  robots: { index: false, follow: true },
};

const GROUP_ORDER: SearchGroup[] = ["Noticias", "Primer equipo", "Partidos", "Multimedia", "Cantera", "Club y páginas"];

type SearchParams = Promise<{ q?: string | string[] }>;

export default async function BuscarPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  const results = query ? await searchSite(query) : [];
  const groups = GROUP_ORDER.map((g) => [g, results.filter((r) => r.group === g)] as [SearchGroup, SearchResult[]]).filter(([, r]) => r.length > 0);

  return (
    <>
      <PageHeader eyebrow="Sitio" title="Buscar">
        <form role="search" action="/buscar" className="mt-4 flex max-w-2xl flex-col gap-2 tablet:flex-row">
          <label htmlFor="q" className="sr-only">
            Buscar en el sitio
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={query}
            maxLength={100}
            placeholder="Jugador, noticia, rival…"
            className="min-h-11 flex-1 border border-white/30 bg-white px-3 text-base text-ink"
          />
          <button type="submit" className="min-h-11 bg-accent px-6 font-display text-lg font-bold uppercase text-ink hover:bg-white">
            Buscar
          </button>
        </form>
      </PageHeader>
      <Container className="py-10">
        {query ? (
          <p role="status" className="mb-6 text-muted">
            {results.length === 0
              ? `Sin resultados para «${query}».`
              : `${results.length} ${results.length === 1 ? "resultado" : "resultados"} para «${query}».`}
          </p>
        ) : null}

        {groups.length > 0 ? (
          <div className="grid grid-cols-1 gap-10">
            {groups.map(([group, items]) => (
              <section key={group} aria-labelledby={`g-${group}`}>
                <h2 id={`g-${group}`} className="mb-3 border-b-2 border-ink pb-2 font-display text-2xl font-bold uppercase">
                  {group}
                </h2>
                <ul className="divide-y divide-line bg-white">
                  {items.map((r) => (
                    <li key={`${r.href}-${r.title}`}>
                      <Link href={r.href} className="block px-4 py-3 no-underline hover:bg-surface">
                        <span className="block font-semibold text-brand">{r.title}</span>
                        {r.detail ? <span className="block text-sm text-muted">{r.detail}</span> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : query ? (
          <EmptyState title="Prueba con otra palabra">
            <p className="mt-2 text-muted">Busca por nombre de jugador, rival, competición o tema de una noticia.</p>
          </EmptyState>
        ) : (
          <p className="text-muted">Escribe al menos dos letras: noticias, jugadores, partidos, galerías, cantera y páginas del club.</p>
        )}
      </Container>
    </>
  );
}
