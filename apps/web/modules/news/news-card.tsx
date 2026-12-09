import Link from "next/link";
import type { PostSummary } from "@azogues/domain";
import { CategoryBadge, MediaImage, cx } from "@azogues/ui";
import { formatDate } from "@/lib/format";

/**
 * Tarjeta de noticia (requisitos: imagen 16:9, categoría con color, título de
 * máximo 3 líneas, fecha). Toda la tarjeta es clicable, pero solo el título es enlace.
 */
export function NewsCard({ post, featured = false, headingLevel = "h3" }: { post: PostSummary; featured?: boolean; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className={cx("group relative flex h-full flex-col bg-white", featured ? "desktop:grid desktop:grid-cols-2" : "")}>
      <MediaImage
        url={post.image?.url ?? null}
        alt={post.image?.alt ?? ""}
        ratio="16 / 9"
        fallbackLabel="DA"
        priority={featured}
        sizes={featured ? "(min-width: 1025px) 50vw, 100vw" : "(min-width: 1025px) 33vw, (min-width: 641px) 50vw, 100vw"}
      />
      <div className={cx("flex flex-1 flex-col gap-3 p-4", featured ? "desktop:justify-center desktop:p-8" : "")}>
        <div>
          <CategoryBadge name={post.category.name} color={post.category.color} />
        </div>
        <Heading className={cx("font-display font-bold uppercase leading-tight line-clamp-3", featured ? "text-3xl desktop:text-4xl" : "text-xl")}>
          <Link href={post.href} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
            {post.title}
          </Link>
        </Heading>
        {featured && post.excerpt ? <p className="text-lg text-muted">{post.excerpt}</p> : null}
        <p className="mt-auto text-sm text-muted">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </p>
      </div>
    </article>
  );
}
