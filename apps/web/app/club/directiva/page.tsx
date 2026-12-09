import type { Metadata } from "next";
import { Container, EmptyState, MediaImage, PageHeader } from "@azogues/ui";
import { getBoard } from "@/lib/content/repository";
import { formatPlainDate } from "@/lib/format";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Directiva",
  description: "Directiva del Deportivo Azogues.",
  alternates: { canonical: "/club/directiva" },
};

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export default async function DirectivaPage() {
  const board = await getBoard();
  return (
    <>
      <PageHeader eyebrow="El club" title="Directiva" description="Quienes dirigen la institución en el periodo vigente." />
      <Container className="py-10">
        {board.length === 0 ? (
          <EmptyState title="Información en preparación" />
        ) : (
          // Orden del club (sort_order): de la presidencia hacia abajo.
          <ol className="grid grid-cols-2 gap-4 tablet:grid-cols-3 desktop:grid-cols-4">
            {board.map((m) => (
              <li key={m.slug}>
                <article className="flex h-full flex-col bg-white">
                  <MediaImage
                    url={m.photo?.url ?? null}
                    alt={m.photo?.alt || `Foto de ${m.fullName}`}
                    ratio="4 / 5"
                    fallbackLabel={initials(m.fullName)}
                    sizes="(min-width: 1025px) 25vw, (min-width: 641px) 33vw, 50vw"
                  />
                  <div className="flex flex-1 flex-col border-t-4 border-brand p-3">
                    <p className="font-display text-sm font-semibold uppercase tracking-widest text-brand">{m.position}</p>
                    <h2 className="font-display text-xl font-bold uppercase leading-tight">{m.fullName}</h2>
                    {m.since ? <p className="mt-1 text-sm text-muted">Desde el {formatPlainDate(m.since)}</p> : null}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}
      </Container>
    </>
  );
}
