import Script from "next/script";

/**
 * Plausible Analytics (plan §2): sin cookies ni datos personales, así que no
 * necesita aviso de consentimiento. Solo se carga si NEXT_PUBLIC_PLAUSIBLE_DOMAIN
 * está definido (producción). La variante outbound-links cuenta también los
 * clics a sitios externos: patrocinadores, venta de entradas y redes.
 */
export function Analytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  if (!domain) return null;
  const src = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io/js/script.outbound-links.js";
  return <Script defer data-domain={domain} src={src} strategy="afterInteractive" />;
}
