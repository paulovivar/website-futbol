import { SectionSubnav } from "@/components/section-subnav";
import { AFICION_LINKS, subnavItems } from "@/modules/pages/sections";

export default function AficionLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SectionSubnav label="Afición" items={subnavItems(AFICION_LINKS)} />
      {children}
    </>
  );
}
