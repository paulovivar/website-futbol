import Link from "next/link";
import type { MatchSummary } from "@azogues/domain";
import { formatKickoff } from "@/lib/format";

/** Resumen del partido mencionado en la noticia, con enlace a su detalle (módulo D). */
export function RelatedMatch({ match }: { match: MatchSummary }) {
  const played = match.status === "finished" && match.homeScore !== null && match.awayScore !== null;
  return (
    <aside aria-labelledby="partido-relacionado" className="relative border-l-4 border-brand bg-white p-4 hover:bg-brand-tint/40">
      <h2 id="partido-relacionado" className="font-display text-sm font-semibold uppercase tracking-widest text-muted">
        Partido relacionado{match.matchday ? ` · ${match.matchday}` : ""}
      </h2>
      <p className="mt-2 font-display text-2xl font-bold uppercase">
        <Link href={match.href} className="text-ink no-underline after:absolute after:inset-0 hover:underline">
          {match.homeClub.shortName}{" "}
          {played ? (
            <span className="tabular-nums">
              {match.homeScore}–{match.awayScore}
            </span>
          ) : (
            "vs."
          )}{" "}
          {match.awayClub.shortName}
        </Link>
      </p>
      {match.kickoffAt ? <p className="mt-1 text-sm text-muted first-letter:uppercase">{formatKickoff(match.kickoffAt)}</p> : null}
      {match.venue ? <p className="text-sm text-muted">{match.venue}</p> : null}
    </aside>
  );
}
