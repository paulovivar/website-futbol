import "server-only";

import type { FormKind, FormValues } from "@azogues/validation";

/**
 * Entrega de formularios (plan §2): el sitio NUNCA escribe en la base de datos.
 * Comprueba Cloudflare Turnstile y envía un correo con la API REST de Resend
 * al buzón del área (cms.site_settings.contact). Sin claves configuradas:
 *   - en desarrollo, "modo demostración": valida pero no envía nada;
 *   - en producción, el formulario responde "no disponible".
 */

const IS_PROD = process.env.NODE_ENV === "production";

export type DeliveryMode = "live" | "demo" | "off";

export function deliveryMode(): DeliveryMode {
  const configured = Boolean(process.env.RESEND_API_KEY && process.env.FORMS_FROM && process.env.TURNSTILE_SECRET_KEY);
  if (configured) return "live";
  // FORMS_DEMO=true: staging sin claves; valida todo pero no envía correos.
  return IS_PROD && process.env.FORMS_DEMO !== "true" ? "off" : "demo";
}

/** Clave pública de Turnstile para el navegador (null = sin widget). */
export function turnstileSiteKey(): string | null {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || null;
}

// --- Límite de envíos por IP --------------------------------------------------
// En memoria: suficiente para un solo contenedor (plan §3.1). Con varias
// instancias habría que moverlo a Redis o a la regla de Cloudflare.
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

export function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) {
    for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
  return recent.length > MAX_PER_WINDOW;
}

// --- Turnstile ------------------------------------------------------------------

export async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return deliveryMode() === "demo";
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8_000),
    });
    const body = (await res.json()) as { success?: boolean };
    return body.success === true;
  } catch {
    return false;
  }
}

// --- Correo ---------------------------------------------------------------------

const KIND_LABEL: Record<FormKind, string> = {
  contact: "Contacto",
  sponsorship: "Patrocinio",
  accreditation: "Acreditación de prensa",
};

const FIELD_LABEL: Record<string, string> = {
  name: "Nombre",
  email: "Correo",
  phone: "Teléfono",
  subject: "Asunto",
  company: "Empresa",
  interest: "Nivel de interés",
  outlet: "Medio",
  role: "Función",
  match: "Partido",
  message: "Mensaje",
};

/** Buzón del área según el formulario; FORMS_TO_OVERRIDE manda todo a uno solo (pruebas). */
export function recipientFor(kind: FormKind, values: Record<string, unknown>, contact: Record<string, string>): string | null {
  const override = process.env.FORMS_TO_OVERRIDE;
  if (override) return override;
  const area = kind === "sponsorship" ? "comercial" : kind === "accreditation" ? "prensa" : String(values.subject ?? "general");
  return contact[area] || contact.general || null;
}

function plainText<K extends FormKind>(kind: K, values: FormValues<K>): string {
  const lines = Object.entries(values)
    .filter(([key, value]) => key !== "consent" && value !== undefined && value !== "")
    .map(([key, value]) => `${FIELD_LABEL[key] ?? key}: ${String(value)}`);
  return [
    `Nuevo formulario de ${KIND_LABEL[kind]} enviado desde el sitio web.`,
    "",
    ...lines,
    "",
    "La persona aceptó la política de privacidad. Responde a este correo para contestarle.",
  ].join("\n");
}

export async function sendMail<K extends FormKind>(kind: K, values: FormValues<K>, to: string): Promise<boolean> {
  const name = String((values as { name: string }).name).replace(/[\r\n]+/g, " ");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.FORMS_FROM,
      to: [to],
      reply_to: (values as { email: string }).email,
      subject: `[Web] ${KIND_LABEL[kind]}: ${name}`,
      text: plainText(kind, values),
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!res?.ok) {
    // Solo el estado: nunca los datos de la persona en los registros.
    console.error(`[formularios] Resend respondió ${res?.status ?? "sin respuesta"} (${kind})`);
    return false;
  }
  return true;
}
