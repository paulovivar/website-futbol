import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { POSITION_LABEL } from "@azogues/domain";
import { allFirstTeamSlugs, getPersonProfile } from "@/lib/content/repository";
import { PersonProfileView } from "@/modules/team/person-profile-view";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await allFirstTeamSlugs("players")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const person = await getPersonProfile(slug);
  if (!person) return {};
  const position = person.membership?.position ? POSITION_LABEL[person.membership.position].singular : "Jugador";
  return {
    title: person.fullName,
    description: `${position} del Deportivo Azogues.`,
    alternates: { canonical: `/equipo/jugadores/${slug}` },
    openGraph: { type: "profile", images: person.photo?.url ? [{ url: person.photo.url, alt: person.photo.alt }] : undefined },
  };
}

export default async function JugadorPage({ params }: { params: Params }) {
  const { slug } = await params;
  const person = await getPersonProfile(slug);
  if (!person) notFound();
  if (person.membership && person.membership.role !== "player") permanentRedirect(`/equipo/cuerpo-tecnico/${slug}`);
  return <PersonProfileView person={person} />;
}
