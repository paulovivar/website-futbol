import Link from "next/link";
import { MATCH_STATUS_LABEL, type MatchSummary } from "@azogues/domain";
import { Container, cx } from "@azogues/ui";
import { kickoffParts } from "@/lib/format";
import { ClubCrest } from "@/modules/matches/club-crest";
import { matchLabel } from "@/modules/matches/match-card";
import { OutcomeBadge } from "@/modules/matches/outcome-badge";

function Item({ label, match, children }: { label: string; match: MatchSummary; children?: React.ReactNode }) {
  const finished = match.status === "finished";
  const when = match.kickoffAt ? kickoffParts(match.kickoffAt) : null;

  // Dos filas (etiqueta y fecha arriba, equipos abajo): en móvil de 375 px los
  // nombres no caben en una sola línea junto a la fecha y el botón.
  return (
    <div className="flex min-w-0 items-center gap-3 py-3">
      <div className="relative grid min-w-0 flex-1 gap-1 hover:underline">
        <div className="flex items-center gap-2">
          <span className="font-display text-xs font-semibold uppercase tracking-widest text-muted">{label}</span>
          {finished ? (
            <OutcomeBadge match={match} />
          ) : when ? (
            <span className="text-sm font-semibold">
              · <span className="inline-block first-letter:uppercase">{when.day}</span> · {when.time}
            </span>
          ) : (
            <span className="text-sm font-semibold">Por confirmar</span>
          )}
        </div>
        <p className="flex min-w-0 items-center gap-2 font-display text-lg font-bold uppercase">
          <ClubCrest club={match.homeClub} size="sm" />
          <span className={cx("truncate", match.homeClub.isOwnClub && "text-brand")}>{match.homeClub.shortName}</span>
          <span className="shrink-0 tabular-nums">
            {finished ? (
              `${match.homeScore}–${match.awayScore}`
            ) : (
              <span className="text-sm text-muted">{match.status === "scheduled" ? "vs." : MATCH_STATUS_LABEL[match.status]}</span>
            )}
          </span>
          <span className={cx("truncate", match.awayClub.isOwnClub && "text-brand")}>{match.awayClub.shortName}</span>
          <ClubCrest club={match.awayClub} size="sm" />
        </p>
        <Link href={match.href} className="absolute inset-0" aria-label={`${label}: ${matchLabel(match)}`} />
      </div>
      {children}
    </div>
  );
}

/**
 * Franja de partido bajo el menú (requisitos: «bloque fijo bajo el menú con
 * próximo partido, último resultado y botón a entradas»). Versión compacta:
 * la tarjeta completa con cuenta regresiva va más abajo en la portada.
 */
export function MatchStrip({ last, next }: { last: MatchSummary | null; next: MatchSummary | null }) {
  if (!last && !next) return null;
  return (
    <section aria-label="Partidos" className="border-b border-line bg-white">
      <Container className="grid grid-cols-1 divide-y divide-line tablet:grid-cols-2 tablet:gap-8 tablet:divide-y-0">
        {last ? <Item label="Último resultado" match={last} /> : null}
        {next ? (
          <Item label={next.status === "live" ? "En juego" : "Próximo partido"} match={next}>
            {next.ticketsUrl ? (
              <a
                href={next.ticketsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative inline-flex min-h-11 shrink-0 items-center bg-accent px-3 font-display text-sm font-bold uppercase text-ink no-underline hover:bg-ink hover:text-white"
              >
                Entradas<span className="sr-only"> (se abre en una ventana nueva)</span>
              </a>
            ) : null}
          </Item>
        ) : null}
      </Container>
    </section>
  );
}
