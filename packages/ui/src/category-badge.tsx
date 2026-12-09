/**
 * Etiqueta de categoría. El color viene del CMS; el texto siempre es blanco sobre
 * ese color, por lo que el panel debe validar que cada color de categoría
 * tenga contraste ≥ 4,5:1 con blanco.
 */
export function CategoryBadge({ name, color }: { name: string; color: string | null }) {
  return (
    <span
      className="inline-block rounded-sm px-2 py-0.5 font-display text-xs font-semibold uppercase tracking-wider text-white"
      style={{ backgroundColor: color ?? "var(--color-ink)" }}
    >
      {name}
    </span>
  );
}
