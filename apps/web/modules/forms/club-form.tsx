"use client";

import Link from "next/link";
import Script from "next/script";
import { useActionState, useEffect, useId, useRef } from "react";
import type { FormKind } from "@azogues/validation";
import { submitForm } from "@/lib/forms/actions";
import { INITIAL_FORM_STATE, type FieldDef } from "@/lib/forms/state";

declare global {
  interface Window {
    turnstile?: { reset: (el?: HTMLElement | string) => void };
  }
}

const inputClass =
  "mt-1 block w-full border border-line bg-white px-3 py-2.5 text-base text-ink aria-[invalid=true]:border-brand aria-[invalid=true]:bg-brand-tint";

/**
 * Formulario público accesible (WCAG 2.2 AA): etiquetas visibles, errores
 * ligados a cada campo con aria-describedby, resumen anunciado y foco al
 * primer campo con error. Funciona sin JavaScript (Server Action), salvo el
 * widget de Turnstile, que lo necesita.
 */
export function ClubForm({
  kind,
  fields,
  submitLabel,
  siteKey,
  demo,
}: {
  kind: FormKind;
  fields: FieldDef[];
  submitLabel: string;
  siteKey: string | null;
  demo: boolean;
}) {
  const [state, action, pending] = useActionState(submitForm.bind(null, kind), INITIAL_FORM_STATE);
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "idle") return;
    // El token de Turnstile se gasta en cada envío: pedir uno nuevo.
    if (turnstileRef.current) window.turnstile?.reset(turnstileRef.current);
    const firstInvalid = state.errors ? formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]") : null;
    (firstInvalid ?? summaryRef.current)?.focus();
  }, [state]);

  if (state.status === "ok") {
    return (
      <div ref={summaryRef} tabIndex={-1} role="status" className="border-l-4 border-win bg-white p-6">
        <p className="text-lg font-semibold">{state.message}</p>
      </div>
    );
  }

  const values = state.values ?? {};
  const errors = state.errors ?? {};
  const fieldId = (name: string) => `${uid}-${name}`;

  return (
    <form ref={formRef} action={action} noValidate className="grid max-w-2xl gap-5 bg-white p-5 tablet:p-6">
      {demo ? (
        <p className="border border-dashed border-line bg-surface p-3 text-sm text-muted">
          Modo demostración: el formulario valida los datos pero no envía correos hasta configurar Resend y Turnstile.
        </p>
      ) : null}

      <div ref={summaryRef} tabIndex={-1} aria-live="assertive" className="outline-none">
        {state.status === "error" ? (
          <p role="alert" className="border-l-4 border-brand bg-brand-tint p-3 font-semibold text-brand-dark">
            {state.message}
          </p>
        ) : null}
      </div>

      <p className="text-sm text-muted">Los campos con * son obligatorios.</p>

      {fields.map((f) => {
        const id = fieldId(f.name);
        const error = errors[f.name];
        const describedBy = [f.hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
        const common = {
          id,
          name: f.name,
          required: f.required,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describedBy,
          defaultValue: values[f.name] ?? "",
          className: inputClass,
        };
        return (
          <div key={f.name}>
            <label htmlFor={id} className="font-semibold">
              {f.label}
              {f.required ? <span aria-hidden="true"> *</span> : null}
            </label>
            {f.hint ? (
              <p id={`${id}-hint`} className="text-sm text-muted">
                {f.hint}
              </p>
            ) : null}
            {f.type === "textarea" ? (
              <textarea {...common} rows={6} maxLength={f.maxLength} />
            ) : f.type === "select" ? (
              <select {...common}>
                <option value="">Elige una opción</option>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input {...common} type={f.type} maxLength={f.maxLength} autoComplete={f.autoComplete} />
            )}
            {error ? (
              <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-brand">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}

      {/* Trampa para robots: invisible y fuera del orden de tabulación. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={fieldId("website")}>No rellenar</label>
        <input id={fieldId("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id={fieldId("consent")}
            name="consent"
            type="checkbox"
            required
            defaultChecked={values.consent === "on"}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? `${fieldId("consent")}-error` : undefined}
            className="mt-1 size-5 shrink-0 accent-brand"
          />
          <label htmlFor={fieldId("consent")}>
            Acepto que el club use estos datos solo para responder mi solicitud, según la{" "}
            <Link href="/legales/privacidad" className="font-semibold text-brand underline">
              política de privacidad
            </Link>
            . *
          </label>
        </div>
        {errors.consent ? (
          <p id={`${fieldId("consent")}-error`} className="mt-1 text-sm font-semibold text-brand">
            {errors.consent}
          </p>
        ) : null}
      </div>

      {siteKey ? (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
          <div ref={turnstileRef} className="cf-turnstile" data-sitekey={siteKey} data-language="es" />
        </>
      ) : null}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 bg-brand px-6 py-3 font-display text-lg font-bold uppercase tracking-wide text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "Enviando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
