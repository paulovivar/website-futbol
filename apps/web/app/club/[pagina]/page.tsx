import { notFound } from "next/navigation";
import { getPage } from "@/lib/content/repository";
import { ContentPage, pageMetadata } from "@/modules/pages/content-page";

export const revalidate = 300;

type Params = Promise<{ pagina: string }>;

/**
 * Páginas del club que son solo texto editable (identidad, misión y visión,
 * instalaciones…). Una página club/* nueva en el CMS aparece sola
 * (dynamicParams); si no existe o no está publicada, 404.
 */
const PRERENDERED = ["identidad", "mision-vision", "instalaciones"];

/** Tienen carpeta propia; una página homónima en el CMS no debe salir aquí. */
const OWN_ROUTES = new Set(["historia", "directiva", "contacto"]);

export async function generateStaticParams() {
  const found = await Promise.all(PRERENDERED.map(async (pagina) => ((await getPage(`club/${pagina}`)) ? { pagina } : null)));
  return found.filter((p) => p !== null);
}

export async function generateMetadata({ params }: { params: Params }) {
  const { pagina } = await params;
  return pageMetadata(`club/${pagina}`);
}

export default async function ClubContentPage({ params }: { params: Params }) {
  const { pagina } = await params;
  if (OWN_ROUTES.has(pagina)) notFound();
  return <ContentPage slug={`club/${pagina}`} eyebrow="El club" />;
}
