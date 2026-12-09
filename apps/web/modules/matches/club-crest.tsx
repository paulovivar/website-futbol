import type { Club } from "@azogues/domain";
import { cx } from "@azogues/ui";

const SIZES = { sm: "size-8 text-xs", md: "size-12 text-sm", lg: "size-20 text-xl tablet:size-24 tablet:text-2xl" } as const;

/**
 * Escudo del club. Es decorativo: el nombre del club siempre va escrito al
 * lado, así que el escudo se oculta a lectores de pantalla.
 * Sin imagen cargada, muestra las iniciales sobre un círculo.
 */
export function ClubCrest({ club, size = "md" }: { club: Club; size?: keyof typeof SIZES }) {
  const base = cx("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-bold", SIZES[size]);
  if (club.crest?.url) {
    // eslint-disable-next-line @next/next/no-img-element -- escudos pequeños servidos por la CDN de medios
    return <img src={club.crest.url} alt="" aria-hidden="true" className={cx(base, "bg-white object-contain p-1")} />;
  }
  const initials = club.shortName
    .replace(/^(Deportivo|Club Sport|Club|Atlético|Unión|Juventud)\s+/i, (m) => m[0] ?? "")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
  return (
    <span aria-hidden="true" className={cx(base, club.isOwnClub ? "bg-brand text-white ring-2 ring-accent" : "bg-line text-ink")}>
      {initials}
    </span>
  );
}
