import { deliveryMode, turnstileSiteKey } from "@/lib/forms/deliver";
import type { FieldDef } from "@/lib/forms/state";
import { ClubForm } from "./club-form";

const PERSON: FieldDef[] = [
  { name: "name", label: "Nombre y apellido", type: "text", required: true, maxLength: 120, autoComplete: "name" },
  { name: "email", label: "Correo electrónico", type: "email", required: true, maxLength: 160, autoComplete: "email" },
  { name: "phone", label: "Teléfono", type: "tel", maxLength: 30, autoComplete: "tel", hint: "Opcional." },
];

const CONTACT: FieldDef[] = [
  ...PERSON,
  {
    name: "subject",
    label: "Asunto",
    type: "select",
    required: true,
    options: [
      { value: "general", label: "Información general" },
      { value: "prensa", label: "Prensa" },
      { value: "comercial", label: "Comercial y patrocinios" },
    ],
  },
  { name: "message", label: "Mensaje", type: "textarea", required: true, maxLength: 3000 },
];

const SPONSORSHIP: FieldDef[] = [
  ...PERSON,
  { name: "company", label: "Empresa o marca", type: "text", required: true, maxLength: 160, autoComplete: "organization" },
  {
    name: "interest",
    label: "Nivel que te interesa",
    type: "select",
    required: true,
    options: [
      { value: "principal", label: "Patrocinador principal" },
      { value: "oficial", label: "Patrocinador oficial" },
      { value: "colaborador", label: "Colaborador" },
      { value: "otro", label: "Aún no lo sé" },
    ],
  },
  { name: "message", label: "Cuéntanos tu idea", type: "textarea", maxLength: 3000, hint: "Opcional." },
];

const ACCREDITATION: FieldDef[] = [
  ...PERSON,
  { name: "outlet", label: "Medio de comunicación", type: "text", required: true, maxLength: 160, autoComplete: "organization" },
  {
    name: "role",
    label: "Función",
    type: "select",
    required: true,
    options: [
      { value: "periodista", label: "Periodista" },
      { value: "fotografo", label: "Fotógrafo" },
      { value: "camarografo", label: "Camarógrafo" },
      { value: "otro", label: "Otra" },
    ],
  },
  { name: "match", label: "Partido", type: "text", required: true, maxLength: 200, hint: "Rival y fecha del partido que quieres cubrir." },
  { name: "message", label: "Comentarios", type: "textarea", maxLength: 1000, hint: "Opcional." },
];

function props() {
  return { siteKey: turnstileSiteKey(), demo: deliveryMode() === "demo" };
}

export function ContactForm() {
  return <ClubForm kind="contact" fields={CONTACT} submitLabel="Enviar mensaje" {...props()} />;
}

export function SponsorshipForm() {
  return <ClubForm kind="sponsorship" fields={SPONSORSHIP} submitLabel="Enviar propuesta" {...props()} />;
}

export function AccreditationForm() {
  return <ClubForm kind="accreditation" fields={ACCREDITATION} submitLabel="Solicitar acreditación" {...props()} />;
}
