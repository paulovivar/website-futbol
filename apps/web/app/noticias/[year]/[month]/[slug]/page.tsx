import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryBadge, Container, MediaImage } from "@azogues/ui";
import { JsonLd } from "@/components/json-ld";
import { RichText } from "@/components/rich-text";
import { allPostParams, getPost, listPosts } from "@/lib/content/repository";
import { formatDate } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { categoryHref } from "@/modules/news/category-filter";
import { NewsCard } from "@/modules/news/news-card";
import { RelatedMatch } from "@/modules/news/related-match";
import { ShareLinks } from "@/modules/news/share-links";

export const revalidate = 300;
// Las noticias nuevas o programadas se generan en la primera visita.
export const dynamicParams = true;

type Params = Promise<{ year: string; month: string; slug: string }>;

export function generateStaticParams() {
  return allPostParams();
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { year, month, slug } = await params;
  const post = await getPost(year, month, slug);
  if (!post) return {};
  return {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt ?? undefined,
    alternates: { canonical: post.href },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt ?? undefined,
      publishedTime: post.publishedAt,
      section: post.category.name,
      images: post.image?.url ? [{ url: post.image.url, alt: post.image.alt }] : undefined,
    },
  };
}

export default async function NoticiaPage({ params }: { params: Params }) {
  const { year, month, slug } = await params;
  const post = await getPost(year, month, slug);
  if (!post) notFound();

  const related = await listPosts({ categorySlug: post.category.slug, excludeSlug: post.slug, limit: 3 });

  return (
    <article>
      <header className="bg-ink text-white">
        <Container className="max-w-3xl py-8 desktop:py-12">
          <nav aria-label="Ruta de navegación" className="text-sm">
            <ol className="flex flex-wrap gap-2 text-white/80">
              <li>
                <Link href="/noticias" className="text-white">
                  Noticias
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={categoryHref(post.category.slug)} className="text-white">
                  {post.category.name}
                </Link>
              </li>
            </ol>
          </nav>
          <div className="mt-4">
            <CategoryBadge name={post.category.name} color={post.category.color} />
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase leading-none tablet:text-5xl">{post.title}</h1>
          {post.excerpt ? <p className="mt-4 text-lg text-white/85">{post.excerpt}</p> : null}
          <p className="mt-4 text-sm text-white/75">
            Publicado el <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          </p>
        </Container>
      </header>

      <Container className="max-w-3xl py-8">
        {post.image ? (
          <figure className="mb-8">
            <MediaImage url={post.image.url} alt={post.image.alt} ratio="16 / 9" fallbackLabel="DA" priority sizes="(min-width: 768px) 768px, 100vw" />
            {post.image.credit ? <figcaption className="mt-2 text-sm text-muted">Foto: {post.image.credit}</figcaption> : null}
          </figure>
        ) : null}

        <RichText value={post.body} className="prose-club" />

        <div className="mt-10 grid gap-8">
          {post.relatedMatch ? <RelatedMatch match={post.relatedMatch} /> : null}

          {post.people.length > 0 ? (
            <section aria-labelledby="protagonistas">
              <h2 id="protagonistas" className="font-display text-sm font-semibold uppercase tracking-widest text-muted">
                Protagonistas
              </h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {post.people.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/equipo/jugadores/${p.slug}`}
                      className="inline-flex min-h-11 items-center bg-white px-4 font-semibold text-ink ring-1 ring-line hover:ring-ink"
                    >
                      {p.fullName}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {post.tags.length > 0 ? (
            <p className="text-sm text-muted">
              Etiquetas: {post.tags.map((t) => t.name).join(", ")}
            </p>
          ) : null}

          <ShareLinks url={`${siteUrl()}${post.href}`} title={post.title} />
        </div>
        <JsonLd
          data={{
            "@type": "NewsArticle",
            headline: post.title,
            description: post.excerpt ?? undefined,
            datePublished: post.publishedAt,
            articleSection: post.category.name,
            url: `${siteUrl()}${post.href}`,
            image: post.image?.url ? [post.image.url] : undefined,
            keywords: post.tags.length > 0 ? post.tags.map((t) => t.name).join(", ") : undefined,
            publisher: { "@type": "SportsTeam", name: "Deportivo Azogues", logo: `${siteUrl()}/icon.svg` },
          }}
        />
      </Container>

      {related.length > 0 ? (
        <Container className="pt-6">
          <section aria-labelledby="relacionadas">
            <h2 id="relacionadas" className="mb-4 border-b-2 border-ink pb-2 font-display text-2xl font-bold uppercase">
              Más de {post.category.name}
            </h2>
            <ul className="grid gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug}>
                  <NewsCard post={p} />
                </li>
              ))}
            </ul>
          </section>
        </Container>
      ) : null}
    </article>
  );
}
