import Link from "next/link";

/**
 * Marca provisional hasta recibir el escudo vectorial oficial (decisión pendiente del club).
 */
export function Wordmark({ siteName }: { siteName: string }) {
  return (
    <Link href="/" className="flex items-center gap-3 text-white no-underline" aria-label={`${siteName}, ir al inicio`}>
      <span
        aria-hidden="true"
        className="flex size-10 items-center justify-center rounded-full border-2 border-accent bg-brand font-display text-lg font-bold"
      >
        DA
      </span>
      <span className="font-display text-xl font-bold uppercase leading-none tracking-wide">
        {siteName}
        <span className="block text-xs font-semibold tracking-widest text-accent">Los Guacamayos</span>
      </span>
    </Link>
  );
}
