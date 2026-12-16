import type { ReactNode } from "react";
import type { Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { dirOf, isLocale, locales, SITE_URL, type Locale } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCompany } from "@/lib/content";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import Motion from "@/components/ui/Motion";
import Consent from "@/components/ui/Consent";
import UniverseLayer from "@/components/universe/UniverseLayer";
import Genesis from "@/components/universe/Genesis";
import ControlCenter from "@/components/ui/ControlCenter";
import Cursor from "@/components/ui/Cursor";
import { PREPAINT } from "@/lib/prepaint";

export const dynamicParams = false;
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export const viewport: Viewport = { themeColor: "#020b16", width: "device-width", initialScale: 1, colorScheme: "dark" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return { ...meta(locale as Locale, ""), icons: { icon: "/brand/favicon.png" } };
}

export default async function RootLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const c = getCompany(locale);
  const org = {
    "@context": "https://schema.org", "@type": "Organization", name: "PureMinds", alternateName: "بيورمايندز", url: SITE_URL,
    logo: `${SITE_URL}/brand/pureminds-logo-navy.png`, email: c.contact.email, telephone: c.contact.phone, slogan: c.statementLatin,
    address: { "@type": "PostalAddress", addressCountry: "SA" },
  };
  return (
    <html lang={locale} dir={dirOf(locale)} data-scene="hero" data-theme="signature" data-intensity="full" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/montserrat-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {locale === "ar" && <link rel="preload" href="/fonts/alexandria-arabic-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add('js');try{localStorage.setItem('pm-locale','${locale}')}catch(e){}` + PREPAINT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body>
        <UniverseLayer />
        <Genesis locale={locale} />
        <Header locale={locale} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer locale={locale} />
        <Motion />
        <ControlCenter locale={locale} />
        <Cursor viewLabel={locale === "ar" ? "عرض" : "View"} />
        <Consent locale={locale} />
      </body>
    </html>
  );
}
