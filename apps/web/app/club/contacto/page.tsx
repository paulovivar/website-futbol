import { SectionHeading } from "@azogues/ui";
import { getSiteSettings } from "@/lib/content/repository";
import { ContactForm } from "@/modules/forms/forms";
import { ContentPage, pageMetadata } from "@/modules/pages/content-page";

export const revalidate = 300;

export function generateMetadata() {
  return pageMetadata("club/contacto");
}

/** Áreas de contacto que el club guarda en cms.site_settings.contact. */
const EMAIL_AREAS: Array<[key: string, label: string]> = [
  ["general", "Información general"],
  ["prensa", "Prensa y acreditaciones"],
  ["comercial", "Comercial y patrocinios"],
];

export default async function ContactoPage() {
  const { contact } = await getSiteSettings();
  const phone = contact.telefono;

  return (
    <ContentPage slug="club/contacto" eyebrow="El club">
      <section aria-labelledby="canales" className="max-w-3xl">
        <SectionHeading id="canales">Escríbenos</SectionHeading>
        <dl className="divide-y divide-line bg-white">
          {EMAIL_AREAS.filter(([key]) => contact[key]).map(([key, label]) => (
            <div key={key} className="grid grid-cols-1 gap-1 px-4 py-3 tablet:grid-cols-[14rem_minmax(0,1fr)]">
              <dt className="font-semibold">{label}</dt>
              <dd>
                <a href={`mailto:${contact[key]}`} className="break-all text-brand">
                  {contact[key]}
                </a>
              </dd>
            </div>
          ))}
          {phone ? (
            <div className="grid grid-cols-1 gap-1 px-4 py-3 tablet:grid-cols-[14rem_minmax(0,1fr)]">
              <dt className="font-semibold">Teléfono</dt>
              <dd>
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="text-brand">
                  {phone}
                </a>
              </dd>
            </div>
          ) : null}
          {contact.direccion ? (
            <div className="grid grid-cols-1 gap-1 px-4 py-3 tablet:grid-cols-[14rem_minmax(0,1fr)]">
              <dt className="font-semibold">Dirección</dt>
              <dd>{contact.direccion}</dd>
            </div>
          ) : null}
        </dl>
      </section>
      <section aria-labelledby="formulario" className="mt-12">
        <SectionHeading id="formulario">Formulario de contacto</SectionHeading>
        <ContactForm />
      </section>
    </ContentPage>
  );
}
