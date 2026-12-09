import { ContentPage, pageMetadata } from "@/modules/pages/content-page";

export const revalidate = 300;

export function generateMetadata() {
  return pageMetadata("cantera/formacion");
}

export default function FormacionPage() {
  return <ContentPage slug="cantera/formacion" eyebrow="Cantera" />;
}
