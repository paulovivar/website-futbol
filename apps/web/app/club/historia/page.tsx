import type { Metadata } from "next";
import { TIMELINE_KIND_LABEL, type TimelineKind } from "@azogues/domain";
import { Container, EmptyState, MediaImage, PageHeader, SectionHeading, cx } from "@azogues/ui";
import { RichText } from "@/components/rich-text";
import { getTimeline } from "@/lib/content/repository";
import { formatPlainDate } from "@/lib/format";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Historia",
  description: "Línea de tiempo del Deportivo Azogues desde su fundación en 2005.",
  alternates: { canonical: "/club/historia" },
};

/** Palmarés: títulos y ascensos. */
const HONOURS: readonly TimelineKind[] = ["title", "promotion"];

const KIND_COLOR: Record<TimelineKind, string> = {
  foundation: "bg-brand text-white",
  promotion: "bg-win text-white",
  title: "bg-accent text-ink",
  relegation: "bg-loss text-white",
  milestone: "bg-ink text-white",
  figure: "bg-ink text-white",
};

export default async function HistoriaPage() {
  const events = await getTimeline();
  const honours = events.filter((e) => HONOURS.includes(e.kind));
  const figures = events.filter((e) => e.kind === "figure");
  const first = events[0]?.date.slice(0, 4);

  return (
    <>
      <PageHeader eyebrow="El club" title="Historia" description={first ? `De ${first} a hoy.` : undefined} />
      <Container className="grid grid-cols-1 gap-12 py-10 desktop:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="linea-de-tiempo">
          <SectionHeading id="linea-de-tiempo">Línea de tiempo</SectionHeading>
          {events.length === 0 ? (
            <EmptyState title="La historia del club se está documentando" />
          ) : (
            <ol className="relative grid grid-cols-1 gap-8 border-l-4 border-brand pl-6">
              {events.map((e) => (
                <li key={`${e.date}-${e.title}`} className="relative">
                  <span aria-hidden="true" className="absolute -left-[2.15rem] top-1 size-4 rounded-full border-4 border-surface bg-brand" />
                  <p className="flex flex-wrap items-center gap-2">
                    <time dateTime={e.date} className="font-display text-xl font-bold">
                      {formatPlainDate(e.date)}
                    </time>
                    <span className={cx("px-2 py-0.5 font-display text-xs font-bold uppercase", KIND_COLOR[e.kind])}>{TIMELINE_KIND_LABEL[e.kind]}</span>
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold uppercase leading-tight">{e.title}</h3>
                  {e.description ? <RichText value={e.description} className="prose-club mt-2" /> : null}
                  {e.image ? (
                    <MediaImage
                      url={e.image.url}
                      alt={e.image.alt || e.title}
                      ratio="16 / 9"
                      fallbackLabel={e.date.slice(0, 4)}
                      className="mt-3 max-w-md"
                      sizes="(min-width: 1025px) 28rem, 100vw"
                    />
                  ) : null}
                </li>
              ))}
            </ol>
          )}
        </section>

        <div className="grid grid-cols-1 content-start gap-10">
          <section aria-labelledby="palmares">
            <SectionHeading id="palmares">Palmarés</SectionHeading>
            {honours.length === 0 ? (
              <p className="text-muted">El palmarés se publicará cuando el club valide sus títulos y ascensos.</p>
            ) : (
              <ul className="divide-y divide-line bg-white">
                {honours.map((e) => (
                  <li key={e.title} className="px-4 py-3">
                    <span className="font-display text-xl font-bold">{e.date.slice(0, 4)}</span> · {e.title}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="figuras">
            <SectionHeading id="figuras">Figuras</SectionHeading>
            {figures.length === 0 ? (
              <p className="text-muted">Las figuras históricas del club se publicarán con el archivo del club.</p>
            ) : (
              <ul className="divide-y divide-line bg-white">
                {figures.map((e) => (
                  <li key={e.title} className="px-4 py-3 font-semibold">
                    {e.title}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </Container>
    </>
  );
}
