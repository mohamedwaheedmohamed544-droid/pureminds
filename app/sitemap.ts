import type { MetadataRoute } from "next";
import { SITE_URL, href, locales, nav } from "@/lib/i18n";
import { getCapabilities, getEcosystem, getProjects } from "@/lib/content";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...nav.map((n) => n.path), "start-a-project", "legal/privacy", "legal/terms", "legal/cookies",
    ...getCapabilities("en").map((c) => `capabilities/${c.slug}`), ...getEcosystem("en").map((e) => `ecosystem/${e.slug}`), ...getProjects("en").map((p) => `work/${p.slug}`)];
  return paths.flatMap((p) => locales.map((l) => ({ url: SITE_URL + href(l, p), alternates: { languages: { ar: SITE_URL + href("ar", p), en: SITE_URL + href("en", p) } } })));
}
