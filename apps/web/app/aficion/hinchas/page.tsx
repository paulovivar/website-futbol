import { ContentPage, pageMetadata } from "@/modules/pages/content-page";

export const revalidate = 300;

export function generateMetadata() {
  return pageMetadata("aficion/hinchas");
}

export default function HinchasPage() {
  return <ContentPage slug="aficion/hinchas" eyebrow="Afición" />;
}
