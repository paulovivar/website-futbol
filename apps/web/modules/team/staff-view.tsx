import { Container, EmptyState, PageHeader } from "@azogues/ui";
import { getStaff } from "@/lib/content/repository";
import { MemberCard } from "./member-card";

const COPY = {
  technical: { title: "Cuerpo técnico", description: "Quienes preparan a nuestro equipo cada semana." },
  medical: { title: "Cuerpo médico", description: "Quienes cuidan la salud de nuestros jugadores." },
} as const;

export async function StaffView({ kind }: { kind: "technical" | "medical" }) {
  const { season, members } = await getStaff(kind);
  const copy = COPY[kind];

  return (
    <>
      <PageHeader eyebrow={`Primer equipo${season ? ` · ${season.name}` : ""}`} title={copy.title} description={copy.description} />
      <Container className="py-10">
        {members.length === 0 ? (
          <EmptyState title="Información en preparación" />
        ) : (
          <ul className="grid grid-cols-2 gap-4 tablet:grid-cols-3 desktop:grid-cols-4">
            {members.map((m) => (
              <li key={m.slug}>
                <MemberCard member={m} href={`/equipo/cuerpo-tecnico/${m.slug}`} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
