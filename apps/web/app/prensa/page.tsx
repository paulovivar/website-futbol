import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, PageHeader, SectionHeading } from "@azogues/ui";
import { getPressKits, getSiteSettings, listPosts } from "@/lib/content/repository";
import { formatBytes } from "@/lib/format";
import { AccreditationForm } from "@/modules/forms/forms";
import { NewsCard } from "@/modules/news/news-card";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Sala de prensa",
  description: "Comunicados oficiales, kit de prensa descargable y acreditación de medios del Deportivo Azogues.",
  alternates: { canonical: "/prensa" },
};

const FILE_KIND: Record<string, string> = {
  "application/zip": "ZIP",
  "application/pdf": "PDF",
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "image/webp": "WebP",
  "image/svg+xml": "SVG",
};

export default async function PrensaPage() {
  const [kits, releases, { contact }] = await Promise.all([
    getPressKits(),
    listPosts({ categorySlug: "comunicados", limit: 3 }),
    getSiteSettings(),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Medios"
        title="Sala de prensa"
        description="Comunicados oficiales, material gráfico del club y acreditaciones para cubrir los partidos."
      />
      <Container className="grid grid-cols-1 gap-14 py-10">
        <section aria-labelledby="comunicados">
          <SectionHeading id="comunicados">Comunicados oficiales</SectionHeading>
          {releases.length > 0 ? (
            <>
              <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
                {releases.map((post) => (
                  <li key={post.slug}>
                    <NewsCard post={post} />
                  </li>
                ))}
              </ul>
              <p className="mt-6">
                <Link href="/noticias/comunicados" className="font-semibold text-brand underline">
                  Ver todos los comunicados
                </Link>
              </p>
            </>
          ) : (
            <EmptyState title="Sin comunicados por ahora" />
          )}
        </section>

        <section aria-labelledby="kit">
          <SectionHeading id="kit">Kit de prensa</SectionHeading>
          {kits.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {kits.map((kit) => (
                <article key={kit.title} className="bg-white p-5 tablet:p-6">
                  <h3 className="font-display text-2xl font-bold uppercase">{kit.title}</h3>
                  {kit.description ? <p className="mt-1 text-muted">{kit.description}</p> : null}
                  <ul className="mt-4 divide-y divide-line border-y border-line">
                    {kit.files.map((file) => {
                      const meta = [FILE_KIND[file.mimeType] ?? "Archivo", file.sizeBytes ? formatBytes(file.sizeBytes) : null]
                        .filter(Boolean)
                        .join(" · ");
                      return (
                        <li key={file.filename} className="grid grid-cols-1 gap-1 py-3 tablet:grid-cols-[minmax(0,1fr)_auto] tablet:items-center">
                          <div className="min-w-0">
                            <p className="break-all font-semibold">{file.filename}</p>
                            <p className="text-sm text-muted">{meta}</p>
                          </div>
                          {file.url ? (
                            <a
                              href={file.url}
                              download
                              className="inline-flex min-h-11 items-center justify-center bg-brand px-4 font-semibold text-white hover:bg-brand-dark"
                            >
                              Descargar<span className="sr-only"> {file.filename} ({meta})</span>
                            </a>
                          ) : (
                            <p className="text-sm text-muted">Descarga disponible cuando se publique el almacén de medios.</p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title="El kit de prensa se publicará pronto" />
          )}
        </section>

        <section aria-labelledby="acreditacion">
          <SectionHeading id="acreditacion">Acreditación de medios</SectionHeading>
          <p className="mb-6 max-w-2xl">
            Solicita tu acreditación al menos 48 horas antes del partido. El área de prensa confirma por correo
            {contact.prensa ? (
              <>
                {" "}
                desde{" "}
                <a href={`mailto:${contact.prensa}`} className="break-all font-semibold text-brand">
                  {contact.prensa}
                </a>
              </>
            ) : null}
            .
          </p>
          <AccreditationForm />
        </section>
      </Container>
    </>
  );
}
