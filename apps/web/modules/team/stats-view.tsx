import Link from "next/link";
import type { PlayerSeasonStats } from "@azogues/domain";
import { Container, EmptyState, PageHeader, SectionHeading } from "@azogues/ui";
import { getSeasonStats } from "@/lib/content/repository";

type Column = { key: keyof Omit<PlayerSeasonStats, "person" | "position" | "shirtNumber">; label: string; abbr: string };

const COLUMNS: Column[] = [
  { key: "appearances", label: "Partidos jugados", abbr: "PJ" },
  { key: "starts", label: "Partidos como titular", abbr: "Tit." },
  { key: "minutes", label: "Minutos", abbr: "Min." },
  { key: "goals", label: "Goles", abbr: "G" },
  { key: "assists", label: "Asistencias", abbr: "A" },
  { key: "yellowCards", label: "Tarjetas amarillas", abbr: "TA" },
  { key: "redCards", label: "Tarjetas rojas", abbr: "TR" },
];

function Ranking({ id, title, rows, value, unit }: { id: string; title: string; rows: PlayerSeasonStats[]; value: (r: PlayerSeasonStats) => number; unit: string }) {
  const top = [...rows].filter((r) => value(r) > 0).sort((a, b) => value(b) - value(a)).slice(0, 5);
  return (
    <section aria-labelledby={id} className="bg-white p-4">
      <h2 id={id} className="font-display text-xl font-bold uppercase">
        {title}
      </h2>
      {top.length === 0 ? (
        <p className="mt-2 text-muted">Sin registros todavía.</p>
      ) : (
        <ol className="mt-3 divide-y divide-line">
          {top.map((r, i) => (
            <li key={r.person.slug} className="flex items-center justify-between gap-3 py-2">
              <span>
                <span className="mr-2 font-display font-bold text-muted">{i + 1}.</span>
                <Link href={`/equipo/jugadores/${r.person.slug}`} className="text-ink">
                  {r.person.fullName}
                </Link>
              </span>
              <span className="font-display text-2xl font-bold tabular-nums">
                {value(r)} <span className="sr-only">{unit}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export async function StatsView() {
  const { season, rows } = await getSeasonStats();
  const sorted = [...rows].sort((a, b) => b.goals - a.goals || b.minutes - a.minutes);

  return (
    <>
      <PageHeader eyebrow="Primer equipo" title={`Estadísticas ${season?.name ?? ""}`.trim()} description="Goleadores, minutos y tarjetas de la temporada." />
      <Container className="py-10">
        {rows.length === 0 ? (
          <EmptyState title="Las estadísticas se publican tras el primer partido" />
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12">
            <div className="grid gap-4 tablet:grid-cols-3">
              <Ranking id="goleadores" title="Goleadores" rows={rows} value={(r) => r.goals} unit="goles" />
              <Ranking id="minutos" title="Más minutos" rows={rows} value={(r) => r.minutes} unit="minutos" />
              <Ranking id="tarjetas" title="Tarjetas" rows={rows} value={(r) => r.yellowCards + r.redCards} unit="tarjetas" />
            </div>

            <section aria-labelledby="tabla-completa">
              <SectionHeading id="tabla-completa">Todos los jugadores</SectionHeading>
              <div className="overflow-x-auto bg-white" tabIndex={0} role="region" aria-labelledby="tabla-completa">
                <table className="w-full min-w-[40rem] border-collapse text-left">
                  <caption className="sr-only">Estadísticas de la temporada {season?.name} por jugador</caption>
                  <thead>
                    <tr className="border-b-2 border-ink">
                      <th scope="col" className="sticky left-0 bg-white px-3 py-2 font-display uppercase">
                        Jugador
                      </th>
                      {COLUMNS.map((c) => (
                        <th key={c.key} scope="col" className="px-3 py-2 text-right font-display uppercase">
                          <abbr title={c.label} className="no-underline">
                            {c.abbr}
                          </abbr>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((r) => (
                      <tr key={r.person.slug} className="border-b border-line">
                        <th scope="row" className="sticky left-0 bg-white px-3 py-2 text-left font-semibold">
                          <Link href={`/equipo/jugadores/${r.person.slug}`} className="text-ink">
                            {r.shirtNumber !== null ? <span className="mr-2 text-muted">{r.shirtNumber}</span> : null}
                            {r.person.fullName}
                          </Link>
                        </th>
                        {COLUMNS.map((c) => (
                          <td key={c.key} className="px-3 py-2 text-right tabular-nums">
                            {r[c.key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </Container>
    </>
  );
}
