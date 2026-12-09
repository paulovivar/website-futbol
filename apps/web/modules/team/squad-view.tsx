import { notFound } from "next/navigation";
import { POSITION_LABEL, POSITION_ORDER } from "@azogues/domain";
import { Container, EmptyState, PageHeader, SectionHeading } from "@azogues/ui";
import { getSeasons, getSquad } from "@/lib/content/repository";
import { MemberCard } from "./member-card";
import { SeasonFilter } from "./season-filter";

/** Plantilla del primer equipo agrupada por posición (módulo C). */
export async function SquadView({ seasonName }: { seasonName?: string }) {
  const [seasons, { season, members }] = await Promise.all([getSeasons(), getSquad(seasonName)]);
  if (!season) notFound();

  return (
    <>
      <PageHeader eyebrow="Primer equipo" title={`Plantilla ${season.name}`} description="Nuestros jugadores, por posición.">
        <SeasonFilter seasons={seasons} active={season.name} basePath="/equipo/plantilla" />
      </PageHeader>
      <Container className="py-10">
        {members.length === 0 ? (
          <EmptyState title={`La plantilla ${season.name} aún no está publicada`}>
            El club la presentará al inicio de la temporada.
          </EmptyState>
        ) : (
          <div className="grid gap-12">
            {POSITION_ORDER.map((position) => {
              const group = members.filter((m) => m.position === position);
              if (group.length === 0) return null;
              const id = `posicion-${position}`;
              return (
                <section key={position} aria-labelledby={id}>
                  <SectionHeading id={id}>{POSITION_LABEL[position].plural}</SectionHeading>
                  <ul className="grid grid-cols-2 gap-4 tablet:grid-cols-3 desktop:grid-cols-4">
                    {group.map((m) => (
                      <li key={m.slug}>
                        <MemberCard member={m} href={`/equipo/jugadores/${m.slug}`} />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </Container>
    </>
  );
}
