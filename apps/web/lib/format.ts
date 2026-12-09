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

const monthFormatter = new Intl.DateTimeFormat("es-EC", { timeZone: CLUB_TIME_ZONE, month: "long", year: "numeric" });
const dayFormatter = new Intl.DateTimeFormat("es-EC", { timeZone: CLUB_TIME_ZONE, weekday: "short", day: "numeric", month: "short" });
const timeFormatter = new Intl.DateTimeFormat("es-EC", { timeZone: CLUB_TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** "diciembre de 2026" (para agrupar el calendario por mes). */
export function formatMonth(iso: string): string {
  return monthFormatter.format(new Date(iso));
}

/** Clave de agrupación por mes en la zona del club: "2026-12". */
export function monthKey(iso: string): string {
  const { year, month } = yearMonth(iso);
  return `${year}-${month}`;
}

/** Fecha corta y hora 24 h por separado, para tarjetas: { day: "dom, 13 dic", time: "15:30" }. */
export function kickoffParts(iso: string): { day: string; time: string } {
  const date = new Date(iso);
  return { day: dayFormatter.format(date).replace(/\./g, ""), time: timeFormatter.format(date) };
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

const plainDateFormatter = new Intl.DateTimeFormat("es-EC", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });

/**
 * Fecha sin hora de la base ("2005-05-25") → "25 de mayo de 2005".
 * Se formatea en UTC a mediodía para que ninguna zona horaria la mueva de día.
 */
export function formatPlainDate(date: string): string {
  return plainDateFormatter.format(new Date(`${date}T12:00:00Z`));
}

const priceFormatter = new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" });

/** Precios en dólares (moneda de Ecuador): "$ 3,00". */
export function formatPrice(value: number): string {
  return priceFormatter.format(value);
}

/** Edad cumplida a una fecha de referencia. */
export function ageOn(birthDate: string, reference = new Date()): number {
  const [y, m, d] = birthDate.split("-").map(Number) as [number, number, number];
  let age = reference.getFullYear() - y;
  const beforeBirthday = reference.getMonth() + 1 < m || (reference.getMonth() + 1 === m && reference.getDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}

/** Tamaño de archivo legible: 4,6 MB, 18 kB. */
export function formatBytes(bytes: number): string {
  const units = ["B", "kB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return `${new Intl.NumberFormat("es-EC", { maximumFractionDigits: unit === 0 ? 0 : 1 }).format(value)} ${units[unit]}`;
}
