/**
 * Cifra grande con etiqueta ("estadísticas en cifras grandes").
 * Debe usarse dentro de un <dl>; dt va primero en el DOM y se muestra debajo.
 */
export function StatTile({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex flex-col-reverse border border-line bg-white p-4">
      <dt className="mt-1 text-sm text-muted">{label}</dt>
      <dd className="font-display text-4xl font-bold leading-none text-ink">{value}</dd>
    </div>
  );
}
