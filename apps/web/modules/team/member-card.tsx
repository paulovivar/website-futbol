import Link from "next/link";
import { POSITION_LABEL, ROLE_LABEL, type SquadMember } from "@azogues/domain";
import { MediaImage } from "@azogues/ui";

function initials(fullName: string): string {
  return fullName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

/**
 * Tarjeta de jugador o integrante del staff (requisitos: foto recortada, dorsal
 * grande, nombre, posición; foto de respaldo si falta).
 */
export function MemberCard({ member, href }: { member: SquadMember; href: string | null }) {
  const subtitle = member.role === "player" && member.position ? POSITION_LABEL[member.position].singular : ROLE_LABEL[member.role];
  const fallback = member.shirtNumber !== null ? String(member.shirtNumber) : initials(member.fullName);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden bg-white">
      <div className="relative">
        <MediaImage
          url={member.photo?.url ?? null}
          alt={member.photo?.alt || `Foto de ${member.fullName}`}
          ratio="4 / 5"
          fallbackLabel={fallback}
          sizes="(min-width: 1025px) 25vw, (min-width: 641px) 33vw, 50vw"
        />
        {member.shirtNumber !== null && member.photo?.url ? (
          <span aria-hidden="true" className="absolute left-3 top-2 font-display text-6xl font-bold text-white drop-shadow">
            {member.shirtNumber}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col border-t-4 border-brand p-3">
        <h3 className="font-display text-xl font-bold uppercase leading-tight">
          {href ? (
            <Link href={href} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
              {member.fullName}
            </Link>
          ) : (
            member.fullName
          )}
        </h3>
        <p className="text-sm text-muted">
          {member.shirtNumber !== null ? <span className="sr-only">Dorsal {member.shirtNumber}, </span> : null}
          {subtitle}
        </p>
      </div>
    </article>
  );
}
