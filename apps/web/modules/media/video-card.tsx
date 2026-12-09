import Link from "next/link";
import { VIDEO_KIND_LABEL, type Video } from "@azogues/domain";
import { formatDate } from "@/lib/format";
import { YouTubeFacade } from "./youtube-facade";

export function VideoCard({ video, headingLevel = "h3" }: { video: Video; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="flex h-full flex-col bg-white">
      <YouTubeFacade youtubeId={video.youtubeId} title={video.title} />
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="font-display text-xs font-semibold uppercase tracking-widest text-brand">{VIDEO_KIND_LABEL[video.kind]}</p>
        <Heading className="font-display text-xl font-bold uppercase leading-tight">{video.title}</Heading>
        {video.description ? <p className="text-muted">{video.description}</p> : null}
        <p className="mt-auto pt-2 text-sm text-muted">
          <time dateTime={video.publishedAt}>{formatDate(video.publishedAt)}</time>
          {video.relatedMatch ? (
            <>
              {" · "}
              <Link href={video.relatedMatch.href} className="text-brand">
                Ver el partido
              </Link>
            </>
          ) : null}
        </p>
      </div>
    </article>
  );
}
