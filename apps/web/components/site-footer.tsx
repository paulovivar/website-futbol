import { Container } from "@azogues/ui";
import type { MenuItem, SiteSettingsRow } from "@/lib/content/tables";
import { NavLink } from "./nav-link";

export const SOCIAL_LABEL: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
};

export function SiteFooter({
  siteName,
  settings,
  items,
  mainItems,
}: {
  siteName: string;
  settings: SiteSettingsRow;
  items: MenuItem[];
  mainItems: MenuItem[];
}) {
  const linkClass = "inline-flex min-h-11 items-center";
  const idle = "text-white/85 hover:text-white";
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white">
      <Container className="grid gap-10 py-12 tablet:grid-cols-2 desktop:grid-cols-4">
        <div>
          <p className="font-display text-2xl font-bold uppercase">{siteName}</p>
          <p className="mt-2 text-sm text-white/75">Azogues, Cañar · Fundado el 25 de mayo de 2005</p>
        </div>

        <nav aria-label="Secciones">
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-accent">Secciones</h2>
          <ul className="mt-3">
            {mainItems.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className={linkClass} idleClassName={idle} activeClassName="text-white underline" pendingClassName="text-white/55">
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Información del club">
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-accent">El club</h2>
          <ul className="mt-3">
            {items.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className={linkClass} idleClassName={idle} activeClassName="text-white underline" pendingClassName="text-white/55">
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-accent">Síguenos</h2>
          <ul className="mt-3">
            {Object.entries(settings.social_links).map(([network, url]) => (
              <li key={network}>
                <a href={url} className={`${linkClass} ${idle}`} rel="noopener noreferrer">
                  {SOCIAL_LABEL[network] ?? network}
                </a>
              </li>
            ))}
          </ul>
          {settings.contact.general ? (
            <p className="mt-4 text-sm text-white/75">
              Contacto: <a href={`mailto:${settings.contact.general}`} className="text-white">{settings.contact.general}</a>
            </p>
          ) : null}
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="py-4 text-xs text-white/65">
          © {year} {siteName}. Sitio oficial.
        </Container>
      </div>
    </footer>
  );
}
