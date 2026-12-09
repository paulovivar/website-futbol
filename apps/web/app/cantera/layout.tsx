import { SectionSubnav } from "@/components/section-subnav";
import { getAcademyCategories } from "@/lib/content/repository";

export default async function CanteraLayout({ children }: { children: React.ReactNode }) {
  const categories = await getAcademyCategories();
  const items = [
    { href: "/cantera", label: "Categorías" },
    ...categories.map((c) => ({ href: `/cantera/${c.slug}`, label: c.name, match: [`/cantera/${c.slug}`] })),
    { href: "/cantera/formacion", label: "Proceso formativo", match: ["/cantera/formacion"] },
  ];
  return (
    <>
      <SectionSubnav label="Cantera" items={items} />
      {children}
    </>
  );
}
