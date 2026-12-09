import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getCategories } from "@/lib/content/repository";
import { NewsList } from "@/modules/news/news-list";

export const revalidate = 300;
export const dynamicParams = true;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.filter((c) => c.slug !== "comunicados").map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: `Noticias · ${category.name}`,
    alternates: { canonical: `/noticias/categoria/${slug}` },
  };
}

export default async function CategoriaPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (slug === "comunicados") permanentRedirect("/noticias/comunicados");
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) notFound();
  return <NewsList categorySlug={slug} title={category.name} />;
}
