import Link from "next/link";
import type { MatchSummary } from "@azogues/domain";
import { formatKickoff } from "@/lib/format";
import { ClubCrest } from "./club-crest";
import { Countdown } from "./countdown";

/**
 * Tarjeta de próximo partido (requisitos: escudos, rival, competición, fecha,
 * hora en 24 h con zona, estadio, cuenta regresiva, botón de entradas).
 * Es el componente más visto: se lee en un segundo. Lo reutilizan Inicio y
 * Afición (Entregas 3 y 4) con la misma fuente, getNextMatch().
 */
export function NextMatch({ match, headingLevel = 2 }: { match: MatchSummary; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as const;
  const isHome = match.homeClub.isOwnClub;

  return (
    <section aria-labelledby="proximo-partido" className="bg-ink text-white">
      <div className="grid grid-cols-1 gap-6 p-5 tablet:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Heading id="proximo-partido" className="font-display text-sm font-semibold uppercase tracking-widest text-accent">
            {match.status === "live" ? "En juego" : "Próximo partido"}
          </Heading>
          <p className="text-sm text-white/80">
            {[match.competition?.name, match.matchday].filter(Boolean).join(" · ")}
          </p>
        </div>

        <p className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
          <span className="grid justify-items-center gap-2">
            <ClubCrest club={match.homeClub} size="lg" />
            <span className="font-display text-xl font-bold uppercase leading-tight tablet:text-3xl">{match.homeClub.shortName}</span>
          </span>
          <span className="font-display text-2xl font-bold text-white/70">
            <span aria-hidden="true">vs.</span>
            <span className="sr-only">contra</span>
          </span>
          <span className="grid justify-items-center gap-2">
            <ClubCrest club={match.awayClub} size="lg" />
            <span className="font-display text-xl font-bold uppercase leading-tight tablet:text-3xl">{match.awayClub.shortName}</span>
          </span>
        </p>

        <div className="grid gap-4 tablet:grid-cols-[1fr_auto] tablet:items-end">
          <div className="grid gap-1">
            {match.kickoffAt ? (
              <p className="text-lg font-semibold first-letter:uppercase">
                <time dateTime={match.kickoffAt}>{formatKickoff(match.kickoffAt)}</time>
              </p>
            ) : (
              <p className="text-lg font-semibold">Fecha y hora por confirmar</p>
            )}
            {match.venue ? (
              <p className="text-white/80">
                {match.venue} · {isHome ? "Local" : "Visitante"}
              </p>
            ) : null}
          </div>
          {match.kickoffAt && match.status === "scheduled" ? <Countdown kickoffAt={match.kickoffAt} /> : null}
        </div>

        <div className="flex flex-wrap gap-3">
          {match.ticketsUrl ? (
            <a
              href={match.ticketsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center bg-accent px-6 font-display text-lg font-bold uppercase text-ink no-underline hover:bg-white"
            >
              Comprar entradas<span className="sr-only"> (se abre en una ventana nueva)</span>
            </a>
          ) : null}
          <Link
            href={match.href}
            className="inline-flex min-h-12 items-center border-2 border-white px-6 font-display text-lg font-semibold uppercase text-white no-underline hover:bg-white hover:text-ink"
          >
            Ver la previa
          </Link>
        </div>
      </div>
    </section>
  );
}
