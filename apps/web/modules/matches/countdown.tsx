"use client";

import { useEffect, useState } from "react";

function parts(ms: number) {
  const minutes = Math.floor(ms / 60_000);
  return { days: Math.floor(minutes / 1440), hours: Math.floor((minutes % 1440) / 60), minutes: minutes % 60 };
}

/**
 * Cuenta regresiva al saque inicial. Se calcula solo en el navegador: la página
 * es estática (ISR) y una hora calculada en el servidor quedaría desfasada.
 * Se actualiza cada 30 s y no se anuncia en vivo (role="timer" no interrumpe).
 */
export function Countdown({ kickoffAt }: { kickoffAt: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return <div className="h-16" aria-hidden="true" />;

  const remaining = Date.parse(kickoffAt) - now;
  if (remaining <= 0) {
    return <p className="font-display text-2xl font-bold uppercase text-accent">{remaining > -2 * 3_600_000 ? "¡Ya se juega!" : ""}</p>;
  }

  const { days, hours, minutes } = parts(remaining);
  const units: Array<[number, string, string]> = [
    [days, "días", "día"],
    [hours, "horas", "hora"],
    [minutes, "minutos", "minuto"],
  ];

  return (
    <div role="timer" aria-label={`Faltan ${days} días, ${hours} horas y ${minutes} minutos`}>
      <ul className="flex gap-2" aria-hidden="true">
        {units.map(([value, plural, singular]) => (
          <li key={plural} className="min-w-16 bg-white/10 px-3 py-2 text-center">
            <span className="block font-display text-3xl font-bold leading-none tabular-nums">{String(value).padStart(2, "0")}</span>
            <span className="text-xs uppercase tracking-wide text-white/80">{value === 1 ? singular : plural}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
