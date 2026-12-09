import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Container, EmptyState, PageHeader } from "@azogues/ui";
import { getCompetitions } from "@/lib/content/repository";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Competiciones",
  alternates: { canonical: "/partidos/competiciones" },
};

export default async function CompeticionesPage() {
  const competitions = await getCompetitions();
  // Con una sola competición, el índice sobra: se va directo a su página.
  if (competitions.length === 1 && competitions[0]) redirect(`/partidos/competiciones/${competitions[0].slug}`);

  return (
    <>
      <PageHeader eyebrow="Partidos" title="Competiciones" />
      <Container className="py-10">
        {competitions.length === 0 ? (
          <EmptyState title="Sin competiciones registradas" />
        ) : (
          <ul className="grid gap-4 tablet:grid-cols-2">
            {competitions.map((c) => (
              <li key={c.slug} className="relative bg-white p-5 ring-1 ring-line hover:ring-ink">
                <h2 className="font-display text-2xl font-bold uppercase">
                  <Link href={`/partidos/competiciones/${c.slug}`} className="text-ink no-underline after:absolute after:inset-0">
                    {c.name}
                  </Link>
                </h2>
                {c.category ? <p className="text-muted">{c.category}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
