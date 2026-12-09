import type { MatchSummary } from "@azogues/domain";
import { formatMonth, monthKey } from "@/lib/format";
import { MatchCard } from "./match-card";

/** Lista de partidos agrupada por mes (zona horaria del club); "por confirmar" al final. */
export function MatchList({ matches, headingLevel = 2 }: { matches: MatchSummary[]; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as const;
  const groups = new Map<string, { label: string; items: MatchSummary[] }>();
  for (const m of matches) {
    const key = m.kickoffAt ? monthKey(m.kickoffAt) : "tbd";
    const label = m.kickoffAt ? formatMonth(m.kickoffAt) : "Fecha por confirmar";
    const group = groups.get(key) ?? { label, items: [] };
    group.items.push(m);
    groups.set(key, group);
  }

  return (
    <div className="grid grid-cols-1 gap-10">
      {[...groups.entries()].map(([key, group]) => (
        <section key={key} aria-labelledby={`mes-${key}`}>
          <Heading id={`mes-${key}`} className="mb-3 font-display text-xl font-bold uppercase first-letter:uppercase">
            {group.label}
          </Heading>
          <ul className="grid grid-cols-1 gap-3 desktop:grid-cols-2">
            {group.items.map((m) => (
              <li key={m.href}>
                <MatchCard match={m} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
