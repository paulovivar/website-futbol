import Link from "next/link";
import type { Category } from "@azogues/domain";
import { cx } from "@azogues/ui";

export function categoryHref(slug: string | null): string {
  if (!slug) return "/noticias";
  return slug === "comunicados" ? "/noticias/comunicados" : `/noticias/categoria/${slug}`;
}

/** Filtro por categoría como enlaces: cada filtro es una URL estática y compartible. */
export function CategoryFilter({ categories, active }: { categories: Category[]; active: string | null }) {
  const items = [{ name: "Todas", slug: null as string | null }, ...categories];
  return (
    <nav aria-label="Categorías de noticias">
      <ul className="flex flex-wrap gap-2">
        {items.map((c) => {
          const isActive = c.slug === active;
          return (
            <li key={c.slug ?? "todas"}>
              <Link
                href={categoryHref(c.slug)}
                aria-current={isActive ? "page" : undefined}
                className={cx(
                  "inline-flex min-h-11 items-center border-2 px-4 font-display text-sm font-semibold uppercase tracking-wide no-underline",
                  isActive ? "border-accent bg-accent text-ink" : "border-white/40 text-white hover:border-white",
                )}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
