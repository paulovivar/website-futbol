import type { Metadata } from "next";
import { Container, EmptyState, PageHeader } from "@azogues/ui";
import { getSiteSettings } from "@/lib/content/repository";
import { SOCIAL_LABEL } from "@/components/site-footer";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Redes sociales",
  description: "Sigue al Deportivo Azogues en sus redes oficiales.",
  alternates: { canonical: "/aficion/redes" },
};

export default async function RedesPage() {
  const { social_links: social } = await getSiteSettings();
  const networks = Object.entries(social).filter(([, url]) => typeof url === "string" && url.startsWith("https://"));

  return (
    <>
      <PageHeader eyebrow="Afición" title="Redes sociales" description="Solo estas son las cuentas oficiales del club." />
      <Container className="py-10">
        {networks.length === 0 ? (
          <EmptyState title="Pronto publicaremos nuestras redes" />
        ) : (
          <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
            {networks.map(([network, url]) => (
              <li key={network}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-20 items-center justify-between gap-3 bg-ink px-5 font-display text-2xl font-bold uppercase text-white no-underline hover:bg-brand"
                >
                  {SOCIAL_LABEL[network] ?? network}
                  <span aria-hidden="true" className="text-accent">
                    ↗
                  </span>
                  <span className="sr-only"> (se abre en una ventana nueva)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
