import { Container } from "@azogues/ui";
import type { MenuItem } from "@/lib/content/tables";
import { NavLink } from "./nav-link";
import { Wordmark } from "./wordmark";

export function SiteHeader({ siteName, items }: { siteName: string; items: MenuItem[] }) {
  return (
    <header className="sticky top-0 z-40 border-b-4 border-brand bg-ink">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Wordmark siteName={siteName} />
        <nav aria-label="Principal" className="hidden desktop:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="inline-flex min-h-11 items-center px-3 font-display text-base font-semibold uppercase tracking-wide no-underline"
                  idleClassName="text-white hover:text-accent"
                  activeClassName="text-accent"
                  pendingClassName="cursor-default text-white/55"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
