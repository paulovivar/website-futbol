import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MATCH_STATUS_LABEL, OUTCOME_LABEL, matchOutcome, type MatchDetail } from "@azogues/domain";
import { Container, SectionHeading, cx } from "@azogues/ui";
import { RichText } from "@/components/rich-text";
import { allMatchParams, getMatch, getMatchMedia, listPostsForMatch } from "@/lib/content/repository";
import { formatKickoff } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { ClubCrest } from "@/modules/matches/club-crest";
import { Lineup } from "@/modules/matches/lineup";
import { MatchTimeline, ScorerList, scorers } from "@/modules/matches/match-events";
import { Countdown } from "@/modules/matches/countdown";
import { GalleryCard } from "@/modules/media/gallery-card";
import { VideoCard } from "@/modules/media/video-card";
import { NewsCard } from "@/modules/news/news-card";
import { ShareLinks } from "@/modules/news/share-links";

export const revalidate = 60;
export const dynamicParams = true;

type Params = Promise<{ temporada: string; slug: string }>;

export function generateStaticParams() {
  return allMatchParams();
}

function title(m: MatchDetail): string {
  const score = m.status === "finished" ? ` ${m.homeScore}-${m.awayScore} ` : " vs. ";
  return `${m.homeClub.name}${score}${m.awayClub.name}`;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { temporada, slug } = await params;
  const match = await getMatch(temporada, slug);
  if (!match) return {};
  const when = match.kickoffAt ? formatKickoff(match.kickoffAt) : "Fecha por confirmar";
  return {
    title: title(match),
    description: [match.competition?.name, match.matchday, when, match.venue].filter(Boolean).join(" · "),
    alternates: { canonical: match.href },
  };
}

const EVENT_STATUS = {
  scheduled: "EventScheduled",
  live: "EventScheduled",
  finished: "EventScheduled",
  postponed: "EventPostponed",
  cancelled: "EventCancelled",
} as const;

/** Datos estructurados schema.org/SportsEvent (requisitos §SEO). */
function JsonLd({ match }: { match: MatchDetail }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: title(match),
    sport: "Soccer",
    url: `${siteUrl()}${match.href}`,
    startDate: match.kickoffAt ?? undefined,
    eventStatus: `https://schema.org/${EVENT_STATUS[match.status]}`,
    location: match.venue ? { "@type": "Place", name: match.venue } : undefined,
    homeTeam: { "@type": "SportsTeam", name: match.homeClub.name },
    awayTeam: { "@type": "SportsTeam", name: match.awayClub.name },
    superEvent: match.competition ? { "@type": "SportsEvent", name: match.competition.name } : undefined,
  };
  // "<" escapado: el contenido viene del CMS y no debe poder cerrar la etiqueta script.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export default async function PartidoPage({ params }: { params: Params }) {
  const { temporada, slug } = await params;
  const match = await getMatch(temporada, slug);
  if (!match) notFound();

  const [posts, media] = await Promise.all([listPostsForMatch(temporada, slug), getMatchMedia(temporada, slug)]);
  const finished = match.status === "finished";
  const outcome = matchOutcome(match);
  const hasLineup = match.lineup.starters.length > 0;
  const backHref = finished ? "/partidos/resultados" : "/partidos/calendario";

  return (
    <article>
      <JsonLd match={match} />
      <header className="bg-ink text-white">
        <Container className="grid gap-6 py-8">
          <nav aria-label="Ruta de navegación" className="text-sm">
            <ol className="flex flex-wrap gap-2 text-white/80">
              <li>
                <Link href="/partidos" className="text-white">
                  Partidos
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={backHref} className="text-white">
                  {finished ? "Resultados" : "Calendario"}
                </Link>
              </li>
            </ol>
          </nav>

          <p className="text-center text-sm uppercase tracking-widest text-white/80">
            {match.competition ? (
              <Link href={`/partidos/competiciones/${match.competition.slug}`} className="text-white">
                {match.competition.name}
              </Link>
            ) : null}
            {[match.phaseName, match.matchday].filter(Boolean).map((s) => ` · ${s}`)}
          </p>

          <h1 className="sr-only">{title(match)}</h1>
          <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3" aria-hidden="true">
            <div className="grid justify-items-center gap-2 text-center">
              <ClubCrest club={match.homeClub} size="lg" />
              <span className="font-display text-xl font-bold uppercase leading-tight tablet:text-3xl">{match.homeClub.shortName}</span>
            </div>
            <div className="pt-4 text-center">
              {finished ? (
                <span className="font-display text-5xl font-bold tabular-nums tablet:text-7xl">
                  {match.homeScore}–{match.awayScore}
                </span>
              ) : (
                <span className="font-display text-3xl font-bold text-white/70">vs.</span>
              )}
            </div>
            <div className="grid justify-items-center gap-2 text-center">
              <ClubCrest club={match.awayClub} size="lg" />
              <span className="font-display text-xl font-bold uppercase leading-tight tablet:text-3xl">{match.awayClub.shortName}</span>
            </div>
          </div>

          {finished ? (
            <div className="grid grid-cols-2 gap-6">
              <ScorerList events={scorers(match, "home")} align="start" />
              <ScorerList events={scorers(match, "away")} align="end" />
            </div>
          ) : null}

          <div className="grid justify-items-center gap-3 text-center">
            <p className="flex flex-wrap items-center justify-center gap-2">
              <span
                className={cx(
                  "px-2 py-0.5 text-sm font-semibold uppercase",
                  outcome === "win" ? "bg-win" : outcome === "loss" ? "bg-loss" : match.status === "live" ? "bg-brand" : "bg-white/15",
                )}
              >
                {outcome ? `${MATCH_STATUS_LABEL.finished} · ${OUTCOME_LABEL[outcome]}` : MATCH_STATUS_LABEL[match.status]}
              </span>
            </p>
            <p className="first-letter:uppercase">
              {match.kickoffAt ? <time dateTime={match.kickoffAt}>{formatKickoff(match.kickoffAt)}</time> : "Fecha y hora por confirmar"}
              {match.venue ? <span className="block text-white/80">{match.venue}</span> : null}
            </p>
            {match.status === "scheduled" && match.kickoffAt ? <Countdown kickoffAt={match.kickoffAt} /> : null}
            {match.ticketsUrl && !finished ? (
              <a
                href={match.ticketsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center bg-accent px-6 font-display text-lg font-bold uppercase text-ink no-underline hover:bg-white"
              >
                Comprar entradas<span className="sr-only"> (se abre en una ventana nueva)</span>
              </a>
            ) : null}
          </div>
        </Container>
      </header>

      <Container className="grid grid-cols-1 gap-12 py-10 desktop:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid grid-cols-1 content-start gap-12">
          {finished && match.report ? (
            <section aria-labelledby="cronica">
              <SectionHeading id="cronica">Crónica</SectionHeading>
              <RichText value={match.report} className="prose-club" />
            </section>
          ) : null}

          {match.preview ? (
            <section aria-labelledby="previa">
              <SectionHeading id="previa">Previa</SectionHeading>
              <RichText value={match.preview} className="prose-club" />
            </section>
          ) : null}

          {hasLineup ? (
            <section aria-labelledby="alineacion">
              <SectionHeading id="alineacion">Alineación del Deportivo Azogues</SectionHeading>
              <Lineup starters={match.lineup.starters} bench={match.lineup.bench} />
            </section>
          ) : null}

          {media.videos.length > 0 ? (
            <section aria-labelledby="video-partido">
              <SectionHeading id="video-partido">{media.videos.length === 1 ? "Video" : "Videos"}</SectionHeading>
              <ul className="grid grid-cols-1 gap-6">
                {media.videos.map((v) => (
                  <li key={v.slug}>
                    <VideoCard video={{ ...v, relatedMatch: null }} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {media.gallery ? (
            <section aria-labelledby="galeria-partido">
              <SectionHeading id="galeria-partido">Galería</SectionHeading>
              <div className="max-w-md">
                <GalleryCard gallery={media.gallery} />
              </div>
            </section>
          ) : null}

          {posts.length > 0 ? (
            <section aria-labelledby="noticias-partido">
              <SectionHeading id="noticias-partido">Noticias del partido</SectionHeading>
              <ul className="grid gap-6 tablet:grid-cols-2">
                {posts.map((p) => (
                  <li key={p.slug}>
                    <NewsCard post={p} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="grid grid-cols-1 content-start gap-12" aria-label="Datos del partido">
          {match.events.length > 0 ? (
            <section aria-labelledby="incidencias">
              <SectionHeading id="incidencias">Incidencias</SectionHeading>
              <MatchTimeline match={match} />
            </section>
          ) : finished ? (
            <p className="text-muted">Sin incidencias registradas.</p>
          ) : null}

          <nav aria-label="Más sobre la competición" className="grid gap-2">
            <Link href="/partidos/tabla" className="font-semibold text-brand">
              Ver la tabla de posiciones
            </Link>
            <Link href={backHref} className="font-semibold text-brand">
              {finished ? "Todos los resultados" : "Calendario completo"}
            </Link>
          </nav>

          <ShareLinks url={`${siteUrl()}${match.href}`} title={title(match)} />
        </aside>
      </Container>
    </article>
  );
}
