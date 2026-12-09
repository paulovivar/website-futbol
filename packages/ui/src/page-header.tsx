import type { ReactNode } from "react";
import { Container } from "./container";

/** Cabecera de página: franja de marca con título (h1), antetítulo y descripción. */
export function PageHeader({
  title,
  eyebrow,
  description,
  children,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="bg-ink text-white">
      <Container className="py-8 desktop:py-12">
        {eyebrow ? (
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-accent">{eyebrow}</p>
        ) : null}
        <h1 className="mt-1 font-display text-4xl font-bold uppercase leading-none tablet:text-5xl">{title}</h1>
        {description ? <p className="mt-3 max-w-2xl text-base text-white/85">{description}</p> : null}
        {children ? <div className="mt-5">{children}</div> : null}
      </Container>
    </header>
  );
}
