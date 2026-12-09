import { SectionSubnav } from "@/components/section-subnav";
import { MULTIMEDIA_LINKS, subnavItems } from "@/modules/pages/sections";

export default function MultimediaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SectionSubnav label="Multimedia" items={subnavItems(MULTIMEDIA_LINKS)} />
      {children}
    </>
  );
}
