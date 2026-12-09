import { getNextMatch } from "@/lib/content/repository";
import { NextMatch } from "@/modules/matches/next-match";
import { ContentPage, pageMetadata } from "@/modules/pages/content-page";

// Requisitos: «el bloque de próximo partido aparece en Inicio, Partidos y
// Entradas con la misma fuente de datos» → misma función y misma frecuencia.
export const revalidate = 60;

export function generateMetadata() {
  return pageMetadata("aficion/entradas");
}

export default async function EntradasPage() {
  const next = await getNextMatch();
  return (
    <ContentPage slug="aficion/entradas" eyebrow="Afición">
      {next ? <NextMatch match={next} /> : null}
    </ContentPage>
  );
}
