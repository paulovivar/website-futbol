import type { Metadata } from "next";
import { NewsList } from "@/modules/news/news-list";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Comunicados oficiales",
  description: "Comunicados oficiales del Deportivo Azogues.",
  alternates: { canonical: "/noticias/comunicados" },
};

export default function ComunicadosPage() {
  return <NewsList categorySlug="comunicados" title="Comunicados oficiales" description="Información oficial de la institución." />;
}
