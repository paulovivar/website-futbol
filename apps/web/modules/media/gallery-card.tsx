import Link from "next/link";
import type { GallerySummary } from "@azogues/domain";
import { MediaImage } from "@azogues/ui";
import { formatPlainDate } from "@/lib/format";

export function GalleryCard({ gallery, headingLevel = "h3" }: { gallery: GallerySummary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col bg-white">
      <div className="relative">
        <MediaImage
          url={gallery.cover?.url ?? null}
          alt={gallery.cover?.alt ?? ""}
          ratio="16 / 9"
          fallbackLabel="Fotos"
          sizes="(min-width: 1025px) 33vw, (min-width: 641px) 50vw, 100vw"
        />
        <span className="absolute bottom-2 right-2 bg-ink/85 px-2 py-1 font-display text-sm font-bold uppercase text-white">
          {gallery.photoCount} {gallery.photoCount === 1 ? "foto" : "fotos"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <Heading className="font-display text-xl font-bold uppercase leading-tight">
          <Link href={gallery.href} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
            {gallery.title}
          </Link>
        </Heading>
        {gallery.date ? (
          <p className="text-sm text-muted">
            <time dateTime={gallery.date}>{formatPlainDate(gallery.date)}</time>
          </p>
        ) : null}
      </div>
    </article>
  );
}
