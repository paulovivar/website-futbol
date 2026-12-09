import type { MenuItem } from "@/lib/content/tables";
import { NavLink } from "./nav-link";

/**
 * Barra inferior fija en móvil (requisitos: Inicio, Partidos, Noticias, Equipo;
 * el resto en un menú). Usa <details> para funcionar sin JavaScript.
 */
export function MobileBar({ items, moreItems }: { items: MenuItem[]; moreItems: MenuItem[] }) {
  const primary = new Set(items.map((i) => i.href));
  const rest = moreItems.filter((i) => !primary.has(i.href));

  return (
    <nav aria-label="Accesos rápidos" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink desktop:hidden">
      <ul className="grid grid-cols-5">
        {items.map((item) => (
          <li key={item.href}>
            <NavLink
              href={item.href}
              className="flex min-h-14 items-center justify-center px-1 text-center font-display text-sm font-semibold uppercase tracking-wide no-underline"
              idleClassName="text-white"
              activeClassName="bg-brand text-white"
              pendingClassName="text-white/55"
            >
              {item.label}
            </NavLink>
          </li>
        ))}
        <li>
          <details className="group h-full">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-center font-display text-sm font-semibold uppercase tracking-wide text-white [&::-webkit-details-marker]:hidden">
              Más
            </summary>
            <ul className="absolute inset-x-0 bottom-14 max-h-[70dvh] overflow-y-auto border-t-4 border-brand bg-ink py-2 shadow-2xl">
              {rest.map((item) => (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    className="flex min-h-12 items-center px-6 font-display text-lg font-semibold uppercase no-underline"
                    idleClassName="text-white"
                    activeClassName="text-accent"
                    pendingClassName="text-white/55"
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </details>
        </li>
      </ul>
    </nav>
  );
}
