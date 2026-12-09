/** Estado que la Server Action devuelve al formulario (useActionState). */
export interface FormState {
  status: "idle" | "ok" | "error";
  message?: string;
  /** Error por campo, ya en español. */
  errors?: Record<string, string>;
  /** Lo que escribió la persona, para no perderlo si hay que corregir algo. */
  values?: Record<string, string>;
}

export const INITIAL_FORM_STATE: FormState = { status: "idle" };

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldDef {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "textarea" | "select";
  required?: boolean;
  maxLength?: number;
  autoComplete?: string;
  options?: FieldOption[];
  hint?: string;
}
