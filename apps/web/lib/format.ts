/** Formatos de fecha y hora para Ecuador (requisitos: hora en 24 h con zona horaria). */

export const CLUB_TIME_ZONE = "America/Guayaquil";

const dateFormatter = new Intl.DateTimeFormat("es-EC", {
  timeZone: CLUB_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-EC", {
  timeZone: CLUB_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

/** "domingo, 13 de diciembre, 15:30 (hora de Ecuador)" */
export function formatKickoff(iso: string): string {
  return `${dateTimeFormatter.format(new Date(iso))} (hora de Ecuador)`;
}

/** Año y mes (con dos dígitos) de una fecha en la zona horaria del club. */
export function yearMonth(iso: string): { year: string; month: string } {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: CLUB_TIME_ZONE, year: "numeric", month: "2-digit" }).formatToParts(
    new Date(iso),
  );
  const year = parts.find((p) => p.type === "year")?.value ?? "0000";
  const month = parts.find((p) => p.type === "month")?.value ?? "00";
  return { year, month };
}

/** Edad cumplida a una fecha de referencia. */
export function ageOn(birthDate: string, reference = new Date()): number {
  const [y, m, d] = birthDate.split("-").map(Number) as [number, number, number];
  let age = reference.getFullYear() - y;
  const beforeBirthday = reference.getMonth() + 1 < m || (reference.getMonth() + 1 === m && reference.getDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}
