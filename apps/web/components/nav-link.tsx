"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isLive } from "@/lib/site";

/**
 * Enlace de navegación con aria-current. Las secciones que aún no están
 * publicadas se muestran como "Próximamente" en vez de llevar a un 404.
 * Solo se aplica una de las tres variantes de color (idle, active, pending)
 * para que no compitan clases de Tailwind.
 */
export function NavLink({
  href,
  children,
  className,
  idleClassName,
  activeClassName,
  pendingClassName,
}: {
  href: string;
  children: ReactNode;
  className: string;
  idleClassName: string;
  activeClassName: string;
  pendingClassName: string;
}) {
  const pathname = usePathname();

  if (!isLive(href)) {
    return (
      <span className={`${className} ${pendingClassName}`} aria-disabled="true">
        {children}
        <span className="sr-only"> (próximamente)</span>
      </span>
    );
  }

  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`${className} ${active ? activeClassName : idleClassName}`}>
      {children}
    </Link>
  );
}
