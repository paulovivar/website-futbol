import type { Metadata } from "next";
import { NewsList } from "@/modules/news/news-list";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Noticias",
  description: "Toda la actualidad del Deportivo Azogues: primer equipo, cantera, fichajes y comunicados.",
  alternates: { canonical: "/noticias" },
};

export default function NoticiasPage() {
  return <NewsList categorySlug={null} title="Noticias" description="La actualidad de nuestro club, contada por nosotros." />;
}
