import Link from "next/link";

export interface HubLink {
  href: string;
  label: string;
  description: string;
}

/** Portada de una sección (Club, Multimedia, Cantera, Afición): accesos a sus páginas. */
export function HubLinks({ links, labelledBy }: { links: HubLink[]; labelledBy?: string }) {
  return (
    <ul aria-labelledby={labelledBy} className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
      {links.map((l) => (
        <li key={l.href}>
          <Link
            href={l.href}
            className="group flex h-full min-h-28 flex-col justify-between gap-2 border-t-4 border-brand bg-white p-5 text-ink no-underline hover:bg-ink hover:text-white"
          >
            <span className="flex items-center justify-between gap-3 font-display text-2xl font-bold uppercase leading-none">
              {l.label}
              <span aria-hidden="true" className="text-brand group-hover:text-accent">
                →
              </span>
            </span>
            <span className="text-muted group-hover:text-white/85">{l.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
