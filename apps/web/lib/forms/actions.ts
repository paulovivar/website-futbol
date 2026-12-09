"use server";

import { headers } from "next/headers";
import { FORM_KINDS, validateForm, type FormKind } from "@azogues/validation";
import { getSiteSettings } from "@/lib/content/repository";
import { deliveryMode, rateLimited, recipientFor, sendMail, verifyTurnstile } from "./deliver";
import type { FormState } from "./state";

/** Campos que se devuelven para volver a rellenar el formulario si hay errores. */
const ECHO_FIELDS = ["name", "email", "phone", "subject", "message", "company", "interest", "outlet", "role", "match", "consent"];

export async function submitForm(kind: FormKind, _prev: FormState, formData: FormData): Promise<FormState> {
  if (!FORM_KINDS.includes(kind)) return { status: "error", message: "Formulario desconocido." };

  const input: Record<string, string> = {};
  for (const [key, value] of formData) if (typeof value === "string") input[key] = value;
  const values = Object.fromEntries(ECHO_FIELDS.filter((k) => input[k]).map((k) => [k, input[k]!.slice(0, 3000)]));

  // Trampa para robots: campo oculto que una persona nunca rellena.
  if (input.website) return { status: "ok", message: "Gracias, recibimos tu mensaje." };

  const mode = deliveryMode();
  const { contact } = await getSiteSettings();
  if (mode === "off") {
    return {
      status: "error",
      message: `El formulario no está disponible ahora. Escríbenos a ${contact.general ?? "nuestro correo"}.`,
      values,
    };
  }

  const result = validateForm(kind, input);
  if (!result.ok) {
    return { status: "error", message: "Revisa los campos marcados.", errors: result.errors, values };
  }

  // Solo cuentan los envíos válidos: corregir errores no bloquea a nadie.
  const h = await headers();
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return { status: "error", message: "Enviaste varios formularios seguidos. Espera unos minutos y vuelve a intentarlo.", values };
  }

  if (!(await verifyTurnstile(input["cf-turnstile-response"] ?? "", ip))) {
    return { status: "error", message: "No pudimos comprobar que eres una persona. Vuelve a intentarlo.", values };
  }

  if (mode === "demo") {
    console.info(`[formularios] modo demostración: ${kind} válido, no se envía correo`);
    return {
      status: "ok",
      message: "Formulario correcto. Modo demostración: no se envió ningún correo (faltan las claves de Resend y Turnstile).",
    };
  }

  const to = recipientFor(kind, result.data, contact);
  if (!to || !(await sendMail(kind, result.data, to))) {
    return { status: "error", message: "No pudimos enviar el mensaje. Inténtalo más tarde o escríbenos por correo.", values };
  }
  return { status: "ok", message: "Gracias, recibimos tu mensaje. Te responderemos lo antes posible." };
}
