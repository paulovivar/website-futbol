import Link from "next/link";
import { MATCH_STATUS_LABEL, type Club, type MatchSummary } from "@azogues/domain";
import { cx } from "@azogues/ui";
import { kickoffParts } from "@/lib/format";
import { ClubCrest } from "./club-crest";
import { OutcomeBadge } from "./outcome-badge";

function Team({ club, align }: { club: Club; align: "start" | "end" }) {
  return (
    <span className={cx("flex min-w-0 items-center gap-2", align === "end" && "flex-row-reverse text-right")}>
      <ClubCrest club={club} size="sm" />
      <span className={cx("truncate font-display text-lg font-semibold uppercase", club.isOwnClub && "text-brand")}>{club.shortName}</span>
    </span>
  );
}

/** Nombre accesible completo del partido, para el enlace de la tarjeta. */
export function matchLabel(match: MatchSummary): string {
  const score = match.status === "finished" ? ` ${match.homeScore} a ${match.awayScore}` : "";
  return `${match.homeClub.name}${score} contra ${match.awayClub.name}`;
}

/**
 * Fila de partido para calendario y resultados: fecha, equipos, marcador u
 * hora, y estado si no es el normal. Toda la tarjeta enlaza al detalle.
 */
export function MatchCard({ match }: { match: MatchSummary }) {
  const when = match.kickoffAt ? kickoffParts(match.kickoffAt) : null;
  const finished = match.status === "finished";
  const unusual = match.status === "live" || match.status === "postponed" || match.status === "cancelled";

  return (
    <article className="group relative grid grid-cols-1 gap-2 bg-white p-4 ring-1 ring-line hover:ring-ink">
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
        {when ? (
          <time dateTime={match.kickoffAt ?? undefined} className="font-semibold text-ink first-letter:uppercase">
            {when.day}
          </time>
        ) : (
          <span className="font-semibold text-ink">Fecha por confirmar</span>
        )}
        {match.matchday ? <span>· {match.matchday}</span> : null}
        {match.competition ? <span className="min-w-0 max-w-full truncate">· {match.competition.name}</span> : null}
      </p>

      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
        <Team club={match.homeClub} align="start" />
        <span className="min-w-16 text-center font-display text-2xl font-bold tabular-nums">
          {finished ? (
            <>
              {match.homeScore}
              <span aria-hidden="true">–</span>
              {match.awayScore}
            </>
          ) : when ? (
            <span className="text-xl">{when.time}</span>
          ) : (
            <span className="text-base text-muted">vs.</span>
          )}
        </span>
        <Team club={match.awayClub} align="end" />
      </div>

      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="truncate text-muted">{match.venue}</span>
        {finished ? (
          <OutcomeBadge match={match} />
        ) : unusual ? (
          <span className={cx("px-2 py-0.5 font-semibold uppercase", match.status === "live" ? "bg-brand text-white" : "bg-line text-ink")}>
            {MATCH_STATUS_LABEL[match.status]}
          </span>
        ) : null}
      </div>

      <Link href={match.href} className="absolute inset-0" aria-label={matchLabel(match)}>
        <span className="sr-only">Ver detalle</span>
      </Link>
    </article>
  );
}
