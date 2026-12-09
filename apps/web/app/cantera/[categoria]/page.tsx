import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, EmptyState, PageHeader, SectionHeading } from "@azogues/ui";
import { RichText } from "@/components/rich-text";
import { getAcademyCategories, getAcademyCategory } from "@/lib/content/repository";
import { MemberCard } from "@/modules/team/member-card";

export const revalidate = 300;

type Params = Promise<{ categoria: string }>;

export async function generateStaticParams() {
  return (await getAcademyCategories()).map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { categoria } = await params;
  const category = await getAcademyCategory(categoria);
  if (!category) return {};
  return {
    title: `Cantera ${category.name}`,
    description: `Horarios, entrenadores e inscripciones de la categoría ${category.name} del Deportivo Azogues.`,
    alternates: { canonical: `/cantera/${categoria}` },
  };
}

export default async function CategoriaPage({ params }: { params: Params }) {
  const { categoria } = await params;
  const category = await getAcademyCategory(categoria);
  if (!category) notFound();

  const ages =
    category.minAge !== null && category.maxAge !== null ? `Jugadores de ${category.minAge} a ${category.maxAge} años` : undefined;

  return (
    <>
      <PageHeader eyebrow="Cantera" title={category.name} description={ages} />
      <Container className="grid grid-cols-1 gap-12 py-10 desktop:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid grid-cols-1 content-start gap-12">
          <section aria-labelledby="horarios">
            <SectionHeading id="horarios">Horarios de entrenamiento</SectionHeading>
            {category.schedule.length === 0 ? (
              <p className="text-muted">Horarios por confirmar.</p>
            ) : (
              <table className="w-full bg-white text-left">
                <caption className="sr-only">Horarios de entrenamiento de {category.name}</caption>
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="px-4 py-2 font-display uppercase">
                      Día
                    </th>
                    <th scope="col" className="px-4 py-2 font-display uppercase">
                      Hora
                    </th>
                    <th scope="col" className="px-4 py-2 font-display uppercase">
                      Lugar
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {category.schedule.map((s) => (
                    <tr key={`${s.dia}-${s.hora}`} className="border-b border-line">
                      <th scope="row" className="px-4 py-3 font-semibold capitalize">
                        {s.dia}
                      </th>
                      <td className="px-4 py-3 tabular-nums">{s.hora}</td>
                      <td className="px-4 py-3">{s.lugar}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section aria-labelledby="entrenadores">
            <SectionHeading id="entrenadores">Entrenadores</SectionHeading>
            {category.coaches.length === 0 ? (
              <EmptyState title="Cuerpo técnico por confirmar" />
            ) : (
              <ul className="grid grid-cols-2 gap-4 tablet:grid-cols-3">
                {category.coaches.map((c) => (
                  <li key={c.slug}>
                    <MemberCard member={c} href={null} />
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-sm text-muted">
              Por protección de datos de menores (LOPDP), no publicamos la nómina de jugadores juveniles.
            </p>
          </section>
        </div>

        <aside aria-labelledby="inscripciones" className="content-start self-start border-t-4 border-accent bg-white p-6">
          <h2 id="inscripciones" className="font-display text-2xl font-bold uppercase leading-none">
            Inscripciones
          </h2>
          {category.enrollment ? <RichText value={category.enrollment} className="prose-club mt-4" /> : null}
          <dl className="mt-4 grid grid-cols-1 gap-3">
            {category.contactEmail ? (
              <div>
                <dt className="text-sm text-muted">Correo</dt>
                <dd>
                  <a href={`mailto:${category.contactEmail}`} className="break-all font-semibold text-brand">
                    {category.contactEmail}
                  </a>
                </dd>
              </div>
            ) : null}
            {category.contactPhone ? (
              <div>
                <dt className="text-sm text-muted">Teléfono</dt>
                <dd>
                  <a href={`tel:${category.contactPhone.replace(/[^\d+]/g, "")}`} className="font-semibold text-brand">
                    {category.contactPhone}
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
          <p className="mt-4">
            <Link href="/cantera/formacion" className="font-semibold text-brand">
              Cómo inscribirse paso a paso
            </Link>
          </p>
        </aside>
      </Container>
    </>
  );
}
