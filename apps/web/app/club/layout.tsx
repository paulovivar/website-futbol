import { SectionSubnav } from "@/components/section-subnav";
import { CLUB_LINKS, subnavItems } from "@/modules/pages/sections";

export default function ClubLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SectionSubnav label="El club" items={subnavItems(CLUB_LINKS)} />
      {children}
    </>
  );
}
