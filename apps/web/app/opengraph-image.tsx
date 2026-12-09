import { ImageResponse } from "next/og";
import { getSiteSettings } from "@/lib/content/repository";

/** Imagen por defecto al compartir cualquier página sin foto propia (1200×630). */
export const alt = "Deportivo Azogues";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const settings = await getSiteSettings();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 72,
          background: "linear-gradient(135deg, #6e0f14 0%, #a3161e 60%, #15171c 100%)",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", width: 120, height: 10, background: "#f4b400", marginBottom: 32 }} />
        <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1, textTransform: "uppercase" }}>{settings.site_name}</div>
        <div style={{ fontSize: 36, marginTop: 24, opacity: 0.85 }}>Sitio oficial · Azogues, Ecuador</div>
      </div>
    ),
    size,
  );
}
