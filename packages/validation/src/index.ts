/**
 * Esquemas de los formularios públicos (plan §2: Zod en packages/validation).
 * Se usan en el servidor para validar lo que llega; el navegador solo aplica
 * los atributos HTML equivalentes (required, maxlength, type="email").
 */
import { z } from "zod";

export const FORM_KINDS = ["contact", "sponsorship", "accreditation"] as const;
export type FormKind = (typeof FORM_KINDS)[number];

const text = (max: number) => z.string().trim().min(1, "Campo obligatorio.").max(max, `Máximo ${max} caracteres.`);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres.`)
    .transform((v) => (v === "" ? undefined : v))
    .optional();

const common = {
  name: text(120),
  email: z.string().trim().toLowerCase().pipe(z.email("Correo no válido.").max(160)),
  phone: optionalText(30).refine((v) => v === undefined || /^[\d +()-]{7,30}$/.test(v), "Teléfono no válido."),
  /** Casilla de consentimiento LOPDP: obligatoria. */
  consent: z.literal("on", { error: "Debes aceptar la política de privacidad." }),
};

export const contactSchema = z.object({
  ...common,
  subject: z.enum(["general", "prensa", "comercial"], { error: "Elige un asunto." }),
  message: text(3000),
});

export const sponsorshipSchema = z.object({
  ...common,
  company: text(160),
  interest: z.enum(["principal", "oficial", "colaborador", "otro"], { error: "Elige un nivel." }),
  message: optionalText(3000),
});

export const accreditationSchema = z.object({
  ...common,
  outlet: text(160),
  role: z.enum(["periodista", "fotografo", "camarografo", "otro"], { error: "Elige una función." }),
  match: text(200),
  message: optionalText(1000),
});

export const FORM_SCHEMAS = {
  contact: contactSchema,
  sponsorship: sponsorshipSchema,
  accreditation: accreditationSchema,
} as const;

export type FormValues<K extends FormKind> = z.infer<(typeof FORM_SCHEMAS)[K]>;

/** Resultado de validar: datos limpios o errores por campo (primer mensaje de cada uno). */
export function validateForm<K extends FormKind>(
  kind: K,
  input: Record<string, unknown>,
): { ok: true; data: FormValues<K> } | { ok: false; errors: Record<string, string> } {
  const result = FORM_SCHEMAS[kind].safeParse(input);
  if (result.success) return { ok: true, data: result.data as FormValues<K> };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return { ok: false, errors };
}
