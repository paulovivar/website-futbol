import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ROLE_LABEL } from "@azogues/domain";
import { allFirstTeamSlugs, getPersonProfile } from "@/lib/content/repository";
import { PersonProfileView } from "@/modules/team/person-profile-view";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await allFirstTeamSlugs("staff")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const person = await getPersonProfile(slug);
  if (!person) return {};
  const role = person.membership ? ROLE_LABEL[person.membership.role] : "Cuerpo técnico";
  return {
    title: person.fullName,
    description: `${role} del Deportivo Azogues.`,
    alternates: { canonical: `/equipo/cuerpo-tecnico/${slug}` },
  };
}

export default async function StaffMemberPage({ params }: { params: Params }) {
  const { slug } = await params;
  const person = await getPersonProfile(slug);
  if (!person) notFound();
  if (person.membership?.role === "player") permanentRedirect(`/equipo/jugadores/${slug}`);
  return <PersonProfileView person={person} />;
}
