import { TeamSubnav } from "@/modules/team/team-subnav";

export default function EquipoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TeamSubnav />
      {children}
    </>
  );
}
