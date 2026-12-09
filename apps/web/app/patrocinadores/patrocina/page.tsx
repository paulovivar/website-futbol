import { SectionHeading } from "@azogues/ui";
import { getSiteSettings } from "@/lib/content/repository";
import { ContentPage, pageMetadata } from "@/modules/pages/content-page";

export const revalidate = 300;

export function generateMetadata() {
  return pageMetadata("patrocinadores/patrocina");
}

export default async function PatrocinaPage() {
  const { contact } = await getSiteSettings();
  return (
    <ContentPage slug="patrocinadores/patrocina" eyebrow="Patrocinadores">
      {contact.comercial ? (
        <section aria-labelledby="hablemos" className="max-w-3xl border-l-4 border-accent bg-white p-6">
          <SectionHeading id="hablemos">Hablemos</SectionHeading>
          <p className="text-lg">
            Escríbenos a{" "}
            <a href={`mailto:${contact.comercial}?subject=${encodeURIComponent("Patrocinio")}`} className="break-all font-semibold text-brand">
              {contact.comercial}
            </a>{" "}
            y te enviamos el dossier comercial.
          </p>
          <p className="mt-2 text-sm text-muted">El formulario de patrocinio llega con la próxima entrega.</p>
        </section>
      ) : null}
    </ContentPage>
  );
}
