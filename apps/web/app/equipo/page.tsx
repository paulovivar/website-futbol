import { redirect } from "next/navigation";

/** /equipo lleva a la plantilla vigente, la vista más consultada del módulo C. */
export default function EquipoPage() {
  redirect("/equipo/plantilla");
}
