import type { Metadata } from "next";
import { SITE_URL, dict, href, type Locale } from "./i18n";

export function meta(locale: Locale, path: string, title?: string, description?: string, image?: string): Metadata {
  const t = dict[locale].meta;
  const fullTitle = title ? `${title} | ${locale === "ar" ? "بيورمايندز" : "PureMinds"}` : t.title;
  const desc = description || t.description;
  const url = SITE_URL + href(locale, path);
  return {
    title: fullTitle,
    description: desc,
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: url, languages: { ar: SITE_URL + href("ar", path), en: SITE_URL + href("en", path), "x-default": SITE_URL + href("ar", path) } },
    openGraph: { title: fullTitle, description: desc, url, siteName: "PureMinds", locale: locale === "ar" ? "ar_SA" : "en_US", type: "website", images: [{ url: image || "/media/gosh7-cover.webp" }] },
    twitter: { card: "summary_large_image", title: fullTitle, description: desc },
  };
}
