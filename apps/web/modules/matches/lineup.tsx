import Link from "next/link";
import { POSITION_LABEL, type LineupEntry } from "@azogues/domain";

function Entry({ entry }: { entry: LineupEntry }) {
  const name = entry.personSlug ? (
    <Link href={`/equipo/jugadores/${entry.personSlug}`} className="font-semibold text-ink">
      {entry.playerName}
    </Link>
  ) : (
    <span className="font-semibold">{entry.playerName}</span>
  );
  return (
    <li className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-4 py-2">
      <span className="font-display text-xl font-bold tabular-nums text-brand">
        {entry.shirtNumber !== null ? (
          <>
            <span className="sr-only">Dorsal </span>
            {entry.shirtNumber}
          </>
        ) : null}
      </span>
      <span>
        {name}
        {entry.isCaptain ? (
          <span className="ml-2 inline-flex size-5 items-center justify-center bg-accent text-xs font-bold text-ink" title="Capitán">
            <span aria-hidden="true">C</span>
            <span className="sr-only">(capitán)</span>
          </span>
        ) : null}
      </span>
      <span className="text-sm text-muted">{entry.position ? POSITION_LABEL[entry.position].singular : null}</span>
    </li>
  );
}

/** Alineación del equipo propio: titulares y suplentes. */
export function Lineup({ starters, bench }: { starters: LineupEntry[]; bench: LineupEntry[] }) {
  return (
    <div className="grid gap-6 tablet:grid-cols-2">
      <div>
        <h3 className="mb-2 font-display text-lg font-bold uppercase">Titulares</h3>
        <ul className="divide-y divide-line bg-white">
          {starters.map((e, i) => (
            <Entry key={i} entry={e} />
          ))}
        </ul>
      </div>
      {bench.length > 0 ? (
        <div>
          <h3 className="mb-2 font-display text-lg font-bold uppercase">Suplentes</h3>
          <ul className="divide-y divide-line bg-white">
            {bench.map((e, i) => (
              <Entry key={i} entry={e} />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
