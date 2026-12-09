import Link from "next/link";

/** Accesos rápidos configurados por el club en cms.home (solo secciones ya publicadas). */
export function QuickLinks({ links }: { links: Array<{ href: string; label: string }> }) {
  if (links.length === 0) return null;
  return (
    <nav aria-labelledby="accesos-rapidos">
      <h2 id="accesos-rapidos" className="mb-4 border-b-2 border-ink pb-2 font-display text-2xl font-bold uppercase leading-none">
        Accesos rápidos
      </h2>
      <ul className="grid grid-cols-2 gap-3 tablet:grid-cols-4">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="flex min-h-16 items-center justify-between gap-2 bg-ink px-4 font-display text-lg font-bold uppercase text-white no-underline hover:bg-brand"
            >
              {l.label}
              <span aria-hidden="true" className="text-accent">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
