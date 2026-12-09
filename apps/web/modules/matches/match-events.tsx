import Link from "next/link";
import { EVENT_LABEL, GOAL_EVENTS, type MatchDetail, type MatchEvent, type MatchEventType } from "@azogues/domain";
import { cx } from "@azogues/ui";

export function minuteLabel(e: Pick<MatchEvent, "minute" | "addedTime">): string {
  return e.addedTime ? `${e.minute}+${e.addedTime}'` : `${e.minute}'`;
}

/** Icono decorativo de cada incidencia; el texto del tipo siempre acompaña. */
function EventIcon({ type }: { type: MatchEventType }) {
  const base = "inline-flex shrink-0 items-center justify-center";
  switch (type) {
    case "goal":
    case "penalty_goal":
    case "own_goal":
      return <span aria-hidden="true" className={cx(base, "size-6 rounded-full bg-ink text-[10px] font-bold text-white")}>GOL</span>;
    case "yellow_card":
      return <span aria-hidden="true" className={cx(base, "h-6 w-4 rounded-sm bg-accent")} />;
    case "second_yellow":
      return <span aria-hidden="true" className={cx(base, "h-6 w-4 rounded-sm bg-gradient-to-br from-accent from-50% to-loss to-50%")} />;
    case "red_card":
      return <span aria-hidden="true" className={cx(base, "h-6 w-4 rounded-sm bg-loss")} />;
    case "sub_in":
      return <span aria-hidden="true" className={cx(base, "size-6 font-bold text-win")}>▲</span>;
    case "sub_out":
      return <span aria-hidden="true" className={cx(base, "size-6 font-bold text-loss")}>▼</span>;
  }
}

function PlayerName({ event }: { event: Pick<MatchEvent, "playerName" | "personSlug"> }) {
  return event.personSlug ? (
    <Link href={`/equipo/jugadores/${event.personSlug}`} className="font-semibold text-ink">
      {event.playerName}
    </Link>
  ) : (
    <span className="font-semibold">{event.playerName}</span>
  );
}

/**
 * Goleadores de un lado, para el marcador. Un autogol se registra con el club
 * del jugador que lo marcó, así que cuenta para el lado contrario.
 */
export function scorers(match: MatchDetail, side: "home" | "away"): MatchEvent[] {
  return match.events.filter((e) => {
    if (!GOAL_EVENTS.includes(e.type)) return false;
    const benefits = e.type === "own_goal" ? (e.side === "home" ? "away" : "home") : e.side;
    return benefits === side;
  });
}

export function ScorerList({ events, align }: { events: MatchEvent[]; align: "start" | "end" }) {
  if (events.length === 0) return null;
  return (
    <ul className={cx("grid gap-0.5 text-sm text-white/85", align === "end" && "text-right")}>
      {events.map((e, i) => (
        <li key={i}>
          {e.playerName} {minuteLabel(e)}
          {e.type === "penalty_goal" ? " (p)" : e.type === "own_goal" ? " (a.g.)" : ""}
        </li>
      ))}
    </ul>
  );
}

/** Incidencias del partido en orden cronológico (minuto a minuto en vivo llega en V2). */
export function MatchTimeline({ match }: { match: MatchDetail }) {
  return (
    <ol className="divide-y divide-line bg-white">
      {match.events.map((e, i) => {
        const club = e.side === "home" ? match.homeClub : match.awayClub;
        return (
          <li key={i} className={cx("grid grid-cols-[3.5rem_1.5rem_1fr] items-center gap-3 px-4 py-3", club.isOwnClub && "bg-brand-tint/40")}>
            <span className="font-display text-xl font-bold tabular-nums">{minuteLabel(e)}</span>
            <EventIcon type={e.type} />
            <span>
              <span className="block">
                <span className="text-muted">{EVENT_LABEL[e.type]}: </span>
                <PlayerName event={e} />
              </span>
              <span className="text-sm text-muted">
                {club.shortName}
                {e.note ? ` · ${e.note}` : ""}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
