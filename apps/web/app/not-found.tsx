import Link from "next/link";
import { Container } from "@azogues/ui";

export default function NotFound() {
  return (
    <Container className="py-20 text-center">
      <p className="font-display text-7xl font-bold text-brand">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold uppercase">No encontramos esta página</h1>
      <p className="mt-3 text-muted">Puede que se haya movido o que aún no esté publicada.</p>
      <Link href="/" className="mt-8 inline-flex min-h-12 items-center bg-brand px-6 font-display text-lg font-semibold uppercase text-white no-underline">
        Volver al inicio
      </Link>
    </Container>
  );
}
