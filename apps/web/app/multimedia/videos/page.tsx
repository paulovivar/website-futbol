import type { Metadata } from "next";
import { VIDEO_KIND_LABEL, type VideoKind } from "@azogues/domain";
import { Container, EmptyState, PageHeader, SectionHeading } from "@azogues/ui";
import { listVideos } from "@/lib/content/repository";
import { VideoCard } from "@/modules/media/video-card";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Videos",
  description: "Resúmenes, entrevistas, ruedas de prensa y videos institucionales del Deportivo Azogues.",
  alternates: { canonical: "/multimedia/videos" },
};

const KIND_ORDER: readonly VideoKind[] = ["highlights", "interview", "press_conference", "institutional", "other"];

export default async function VideosPage() {
  const videos = await listVideos();
  return (
    <>
      <PageHeader eyebrow="Multimedia" title="Videos" description="Resúmenes, entrevistas, ruedas de prensa e institucional." />
      <Container className="grid grid-cols-1 gap-12 py-10">
        {videos.length === 0 ? <EmptyState title="Aún no hay videos publicados" /> : null}
        {KIND_ORDER.map((kind) => {
          const group = videos.filter((v) => v.kind === kind);
          if (group.length === 0) return null;
          return (
            <section key={kind} aria-labelledby={`videos-${kind}`}>
              <SectionHeading id={`videos-${kind}`}>{VIDEO_KIND_LABEL[kind]}</SectionHeading>
              <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
                {group.map((v) => (
                  <li key={v.slug}>
                    <VideoCard video={v} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </Container>
    </>
  );
}
