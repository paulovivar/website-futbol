import Link from "next/link";
import { Container, SectionHeading } from "@azogues/ui";
import { listPosts } from "@/lib/content/repository";
import { NewsCard } from "@/modules/news/news-card";

export const revalidate = 300;

/**
 * Portada PROVISIONAL. La portada definitiva (módulo A: próximo partido,
 * último resultado, mini tabla, galería, patrocinadores) es la Entrega 3, en
 * S8, cuando existan los módulos D y F que reúne.
 */
export default async function HomePage() {
  const posts = await listPosts({ limit: 3 });

  return (
    <>
      <section className="bg-ink text-white">
        <Container className="py-12 desktop:py-20">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-accent">Sitio oficial</p>
          <h1 className="mt-2 max-w-3xl font-display text-5xl font-bold uppercase leading-none tablet:text-6xl">
            Deportivo Azogues
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85">Los Guacamayos de Azogues. Nuestro equipo, nuestra cantera, nuestra ciudad.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/noticias" className="inline-flex min-h-12 items-center bg-brand px-6 font-display text-lg font-semibold uppercase text-white no-underline hover:bg-brand-dark">
              Últimas noticias
            </Link>
            <Link href="/equipo/plantilla" className="inline-flex min-h-12 items-center border-2 border-white px-6 font-display text-lg font-semibold uppercase text-white no-underline hover:bg-white hover:text-ink">
              Conoce la plantilla
            </Link>
          </div>
        </Container>
      </section>

      <Container className="py-10">
        <section aria-labelledby="ultimas">
          <SectionHeading
            id="ultimas"
            action={
              <Link href="/noticias" className="font-semibold text-brand">
                Ver todas
              </Link>
            }
          >
            Últimas noticias
          </SectionHeading>
          <ul className="grid gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
            {posts.map((post) => (
              <li key={post.slug}>
                <NewsCard post={post} />
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
