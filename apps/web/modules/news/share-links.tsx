/**
 * Botones de compartir como enlaces simples: sin scripts de terceros que
 * pesen en móvil (requisitos: "qué no copiar").
 */
export function ShareLinks({ url, title }: { url: string; title: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "X", href: `https://x.com/intent/post?text=${t}&url=${u}` },
  ];

  return (
    <div>
      <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted">Compartir</h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.name}>
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center border-2 border-ink px-4 font-display text-sm font-semibold uppercase no-underline text-ink hover:bg-ink hover:text-white"
            >
              {l.name}
              <span className="sr-only"> (se abre en una ventana nueva)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
