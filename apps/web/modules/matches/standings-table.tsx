import type { StandingsTable as Table } from "@azogues/domain";
import { cx } from "@azogues/ui";
import { formatDate } from "@/lib/format";
import { ClubCrest } from "./club-crest";

const FULL_COLUMNS = [
  { key: "played", abbr: "PJ", label: "Partidos jugados" },
  { key: "won", abbr: "G", label: "Ganados" },
  { key: "drawn", abbr: "E", label: "Empatados" },
  { key: "lost", abbr: "P", label: "Perdidos" },
  { key: "goalsFor", abbr: "GF", label: "Goles a favor" },
  { key: "goalsAgainst", abbr: "GC", label: "Goles en contra" },
  { key: "goalDifference", abbr: "DG", label: "Diferencia de goles" },
] as const;

const COMPACT_COLUMNS = [
  { key: "played", abbr: "PJ", label: "Partidos jugados" },
  { key: "goalDifference", abbr: "DG", label: "Diferencia de goles" },
] as const;

function signed(n: number): string {
  return n > 0 ? `+${n}` : String(n);
}

/**
 * Tabla de posiciones (requisitos: Pos, equipo, PJ, G, E, P, GF, GC, DG, Pts;
 * fila del club resaltada; versión compacta para la portada).
 */
export function StandingsTable({ table, compact = false, captionId }: { table: Table; compact?: boolean; captionId?: string }) {
  const columns = compact ? COMPACT_COLUMNS : FULL_COLUMNS;
  return (
    <div>
      <div className="overflow-x-auto bg-white ring-1 ring-line" tabIndex={0} role="region" aria-labelledby={captionId}>
        <table className={cx("w-full border-collapse text-left", !compact && "min-w-[36rem]")}>
          <caption id={captionId} className="sr-only">
            Tabla de posiciones: {table.competition.name}, {table.phase.name} {table.phase.seasonName}
          </caption>
          <thead>
            <tr className="border-b-2 border-ink font-display uppercase">
              <th scope="col" className="w-10 px-2 py-2 text-center">
                <abbr title="Posición" className="no-underline">
                  Pos
                </abbr>
              </th>
              <th scope="col" className="px-2 py-2">
                Equipo
              </th>
              {columns.map((c) => (
                <th key={c.key} scope="col" className="px-2 py-2 text-right">
                  <abbr title={c.label} className="no-underline">
                    {c.abbr}
                  </abbr>
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-right">
                <abbr title="Puntos" className="no-underline">
                  Pts
                </abbr>
              </th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => {
              const own = row.club.isOwnClub;
              return (
                <tr key={row.club.id} className={cx("border-b border-line", own && "bg-brand-tint font-semibold")}>
                  <td className={cx("px-2 py-2 text-center tabular-nums", own && "border-l-4 border-brand")}>{row.position}</td>
                  <th scope="row" className="px-2 py-2 font-normal">
                    <span className="flex items-center gap-2">
                      <ClubCrest club={row.club} size="sm" />
                      <span className={cx(own && "font-bold text-brand")}>{compact ? row.club.shortName : row.club.name}</span>
                      {own ? <span className="sr-only">(nuestro club)</span> : null}
                    </span>
                  </th>
                  {columns.map((c) => (
                    <td key={c.key} className="px-2 py-2 text-right tabular-nums">
                      {c.key === "goalDifference" ? signed(row[c.key]) : row[c.key]}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right font-display text-lg font-bold tabular-nums">{row.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {table.updatedAt && !compact ? (
        <p className="mt-2 text-sm text-muted">
          Actualizada el <time dateTime={table.updatedAt}>{formatDate(table.updatedAt)}</time>. Tabla cargada por el club.
        </p>
      ) : null}
    </div>
  );
}
