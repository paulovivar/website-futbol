import Link from "next/link";
import type { Season } from "@azogues/domain";
import { cx } from "@azogues/ui";

/** Filtro de temporada como enlaces: la temporada vigente vive en la URL sin sufijo. */
export function SeasonFilter({ seasons, active, basePath }: { seasons: Season[]; active: string; basePath: string }) {
  if (seasons.length < 2) return null;
  return (
    <nav aria-label="Temporada">
      <ul className="flex flex-wrap gap-2">
        {seasons.map((s) => {
          const isActive = s.name === active;
          return (
            <li key={s.id}>
              <Link
                href={s.isCurrent ? basePath : `${basePath}/${s.name}`}
                aria-current={isActive ? "page" : undefined}
                className={cx(
                  "inline-flex min-h-11 items-center border-2 px-4 font-display text-sm font-semibold uppercase no-underline",
                  isActive ? "border-accent bg-accent text-ink" : "border-white/40 text-white hover:border-white",
                )}
              >
                Temporada {s.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
