import Link from "next/link";
import { POSITION_LABEL, ROLE_LABEL, type PersonProfile } from "@azogues/domain";
import { Container, MediaImage, SectionHeading, StatTile } from "@azogues/ui";
import { RichText } from "@/components/rich-text";
import { getPlayerMatches, getPlayerStats, listPostsForPerson } from "@/lib/content/repository";
import { ageOn, formatDate, formatKickoff } from "@/lib/format";
import { NewsCard } from "@/modules/news/news-card";

/**
 * Ficha de jugador o integrante del staff (requisitos: cabecera con foto y
 * dorsal, datos personales, estadísticas de temporada, noticias relacionadas).
 * La galería del jugador llega con el módulo F.
 */
export async function PersonProfileView({ person }: { person: PersonProfile }) {
  const isPlayer = person.membership?.role === "player";
  const [stats, matches, posts] = await Promise.all([
    isPlayer ? getPlayerStats(person.slug) : Promise.resolve(null),
    isPlayer ? getPlayerMatches(person.slug) : Promise.resolve([]),
    listPostsForPerson(person.slug),
  ]);

  const subtitle = person.membership
    ? isPlayer && person.membership.position
      ? POSITION_LABEL[person.membership.position].singular
      : ROLE_LABEL[person.membership.role]
    : null;

  const facts: Array<[string, string]> = [];
  if (person.birthDate) facts.push(["Fecha de nacimiento", `${formatDate(`${person.birthDate}T12:00:00Z`)} (${ageOn(person.birthDate)} años)`]);
  if (person.birthplace) facts.push(["Lugar de nacimiento", person.birthplace]);
  if (person.nationality) facts.push(["Nacionalidad", person.nationality]);
  if (person.heightCm) facts.push(["Estatura", `${(person.heightCm / 100).toFixed(2).replace(".", ",")} m`]);
  if (person.membership) facts.push(["Equipo", person.membership.teamName]);

  return (
    <article>
      <header className="bg-ink text-white">
        <Container className="grid items-end gap-6 py-8 tablet:grid-cols-[minmax(0,18rem)_1fr]">
          <div className="max-w-72">
            <MediaImage
              url={person.photo?.url ?? null}
              alt={person.photo?.alt || `Foto de ${person.fullName}`}
              ratio="4 / 5"
              fallbackLabel={person.membership?.shirtNumber != null ? String(person.membership.shirtNumber) : undefined}
              priority
              sizes="288px"
            />
          </div>
          <div>
            {person.membership?.shirtNumber != null ? (
              <p className="font-display text-7xl font-bold leading-none text-accent">
                <span className="sr-only">Dorsal </span>
                {person.membership.shirtNumber}
              </p>
            ) : null}
            <h1 className="font-display text-5xl font-bold uppercase leading-none tablet:text-6xl">
              <span className="block text-2xl font-semibold tablet:text-3xl">{person.firstName}</span>
              {person.lastName}
            </h1>
            {person.knownAs ? <p className="mt-2 text-lg text-white/85">“{person.knownAs}”</p> : null}
            {subtitle ? <p className="mt-2 font-display text-xl font-semibold uppercase tracking-wide text-accent">{subtitle}</p> : null}
          </div>
        </Container>
      </header>

      <Container className="grid grid-cols-1 gap-12 py-10 desktop:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <section aria-labelledby="datos">
          <SectionHeading id="datos">Datos</SectionHeading>
          <dl className="divide-y divide-line bg-white">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          {person.biography ? <RichText value={person.biography} className="prose-club mt-6" /> : null}
        </section>

        <div className="grid gap-12">
          {stats ? (
            <section aria-labelledby="estadisticas">
              <SectionHeading id="estadisticas">Temporada actual</SectionHeading>
              <dl className="grid grid-cols-2 gap-3 tablet:grid-cols-4">
                <StatTile value={stats.appearances} label="Partidos" />
                <StatTile value={stats.starts} label="Titular" />
                <StatTile value={stats.minutes} label="Minutos" />
                <StatTile value={stats.goals} label="Goles" />
                <StatTile value={stats.assists} label="Asistencias" />
                <StatTile value={stats.yellowCards} label="Amarillas" />
                <StatTile value={stats.redCards} label="Rojas" />
              </dl>
            </section>
          ) : null}

          {matches.length > 0 ? (
            <section aria-labelledby="partidos-jugados">
              <SectionHeading id="partidos-jugados">Partidos con alineación publicada</SectionHeading>
              <ul className="divide-y divide-line bg-white">
                {matches.map(({ match, isStarter }) => (
                  <li key={match.slug} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <Link href={match.href} className="font-semibold text-ink">
                      {match.homeClub.shortName} {match.homeScore ?? ""}–{match.awayScore ?? ""} {match.awayClub.shortName}
                    </Link>
                    <span className="text-sm text-muted">
                      {match.kickoffAt ? formatKickoff(match.kickoffAt) : null} · {isStarter ? "Titular" : "Suplente"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {posts.length > 0 ? (
            <section aria-labelledby="noticias-relacionadas">
              <SectionHeading id="noticias-relacionadas">Noticias</SectionHeading>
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
      </Container>
    </article>
  );
}
