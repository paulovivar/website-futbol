import type { MatchSummary } from "@azogues/domain";
import { formatKickoff } from "@/lib/format";

/**
 * Resumen del partido mencionado en la noticia. El enlace al detalle del
 * partido llega con el módulo D (Entrega 2).
 */
export function RelatedMatch({ match }: { match: MatchSummary }) {
  const played = match.status === "finished" && match.homeScore !== null && match.awayScore !== null;
  return (
    <aside aria-labelledby="partido-relacionado" className="border-l-4 border-brand bg-white p-4">
      <h2 id="partido-relacionado" className="font-display text-sm font-semibold uppercase tracking-widest text-muted">
        Partido relacionado{match.matchday ? ` · ${match.matchday}` : ""}
      </h2>
      <p className="mt-2 font-display text-2xl font-bold uppercase">
        {match.homeClub.shortName}{" "}
        {played ? (
          <span className="tabular-nums">
            {match.homeScore}–{match.awayScore}
          </span>
        ) : (
          "vs."
        )}{" "}
        {match.awayClub.shortName}
      </p>
      {match.kickoffAt ? <p className="mt-1 text-sm text-muted">{formatKickoff(match.kickoffAt)}</p> : null}
      {match.venue ? <p className="text-sm text-muted">{match.venue}</p> : null}
    </aside>
  );
}
