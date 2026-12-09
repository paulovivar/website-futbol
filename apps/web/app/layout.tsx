import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { MobileBar } from "@/components/mobile-bar";
import { getNavigation, getSiteSettings, getSponsors } from "@/lib/content/repository";
import { siteUrl } from "@/lib/site";
import { SponsorStrip } from "@/modules/sponsors/sponsor-strip";
import "./globals.css";

// next/font descarga las fuentes en el build y las sirve desde el propio sitio (autoalojadas).
const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display-src",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans-src",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: settings.default_seo_title ?? settings.site_name, template: `%s · ${settings.site_name}` },
    description: settings.default_seo_desc ?? undefined,
    openGraph: { siteName: settings.site_name, locale: "es_EC", type: "website" },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#15171c",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [navigation, settings, sponsors] = await Promise.all([getNavigation(), getSiteSettings(), getSponsors()]);

  return (
    <html lang="es-EC" className={`${display.variable} ${sans.variable}`}>
      <body className="flex min-h-dvh flex-col pb-16 desktop:pb-0">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
        >
          Saltar al contenido
        </a>
        <SiteHeader siteName={settings.site_name} items={navigation.main_menu} />
        <main id="contenido" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <SponsorStrip sponsors={sponsors} />
        <SiteFooter siteName={settings.site_name} settings={settings} items={navigation.footer_menu} mainItems={navigation.main_menu} />
        <MobileBar items={navigation.mobile_bar} moreItems={[...navigation.main_menu, ...navigation.footer_menu]} />
        <JsonLd
          data={{
            "@type": "SportsTeam",
            name: settings.site_name,
            sport: "Soccer",
            url: siteUrl(),
            logo: `${siteUrl()}/icon.svg`,
            location: { "@type": "Place", name: "Azogues, Cañar, Ecuador" },
            sameAs: Object.values(settings.social_links).filter((u) => /^https:\/\//.test(u)),
          }}
        />
        <Analytics />
      </body>
    </html>
  );
}
