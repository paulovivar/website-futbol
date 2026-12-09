import { getPage } from "@/lib/content/repository";
import { ContentPage, pageMetadata } from "@/modules/pages/content-page";

export const revalidate = 300;

type Params = Promise<{ pagina: string }>;

/** Privacidad, términos y cookies: páginas editables legales/* del CMS. */
const PRERENDERED = ["privacidad", "terminos", "cookies"];

export async function generateStaticParams() {
  const found = await Promise.all(PRERENDERED.map(async (pagina) => ((await getPage(`legales/${pagina}`)) ? { pagina } : null)));
  return found.filter((p) => p !== null);
}

export async function generateMetadata({ params }: { params: Params }) {
  const { pagina } = await params;
  return pageMetadata(`legales/${pagina}`);
}

export default async function LegalPage({ params }: { params: Params }) {
  const { pagina } = await params;
  return <ContentPage slug={`legales/${pagina}`} eyebrow="Información legal" />;
}
