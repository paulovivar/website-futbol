import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * Producción: todo indexable. Staging o local (SITE_NOINDEX=true): nada, para
 * que Google no indexe copias de prueba del sitio.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.SITE_NOINDEX === "true") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
