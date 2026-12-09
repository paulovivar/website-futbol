import type { ReactNode } from "react";

export function SectionHeading({ id, children, action }: { id?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b-2 border-ink pb-2">
      <h2 id={id} className="font-display text-2xl font-bold uppercase leading-none">
        {children}
      </h2>
      {action}
    </div>
  );
}
