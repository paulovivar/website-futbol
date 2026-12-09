import { Container, EmptyState, PageHeader } from "@azogues/ui";
import { getCategories, listPosts } from "@/lib/content/repository";
import { CategoryFilter } from "./category-filter";
import { NewsCard } from "./news-card";

/**
 * Listado de noticias (requisitos: una destacada a ancho completo y rejilla
 * con categoría visible). Se usa en /noticias, /noticias/categoria/[slug] y
 * /noticias/comunicados.
 */
export async function NewsList({ categorySlug, title, description }: { categorySlug: string | null; title: string; description?: string }) {
  const [categories, posts] = await Promise.all([getCategories(), listPosts(categorySlug ? { categorySlug } : {})]);
  const [featured, ...rest] = posts;

  return (
    <>
      <PageHeader eyebrow="Noticias" title={title} description={description}>
        <CategoryFilter categories={categories} active={categorySlug} />
      </PageHeader>
      <Container className="py-10">
        {featured ? (
          <>
            <h2 className="sr-only">Noticia destacada</h2>
            <NewsCard post={featured} featured />
            {rest.length > 0 ? (
              <section aria-labelledby="mas-noticias" className="mt-10">
                <h2 id="mas-noticias" className="sr-only">
                  Más noticias
                </h2>
                <ul className="grid gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
                  {rest.map((post) => (
                    <li key={post.slug}>
                      <NewsCard post={post} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        ) : (
          <EmptyState title="Aún no hay noticias aquí">Vuelve pronto: nuestro equipo de prensa publica cada semana.</EmptyState>
        )}
      </Container>
    </>
  );
}
