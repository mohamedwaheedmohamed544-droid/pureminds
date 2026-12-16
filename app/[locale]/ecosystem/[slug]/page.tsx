import Link from "next/link";
import { notFound } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { dict, href, locales } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCapabilities, getEcosystem } from "@/lib/content";
import { CTA, Eyebrow, PageHero } from "@/components/ui/bits";

export const dynamicParams = false;
export function generateStaticParams() { return locales.flatMap((locale) => getEcosystem(locale).map((e) => ({ locale, slug: e.slug }))); }
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params; const e = getEcosystem(locale).find((x) => x.slug === slug)!; return meta(locale, `ecosystem/${slug}`, e.name, e.desc);
}
export default async function Biz({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params; const t = dict[locale];
  const all = getEcosystem(locale); const e = all.find((x) => x.slug === slug); if (!e) notFound();
  const caps = getCapabilities(locale).filter((c) => e.caps.includes(c.slug));
  return (
    <>
      <PageHero scene="ecosystem" eyebrow={`${t.nav.ecosystem} · ${e.relationLabel}`} title={e.name} intro={e.desc} />
      <section className="section" data-scene="ecosystem">
        <div className="wrap two">
          <div>
            <Eyebrow>{e.role}</Eyebrow>
            <p className="lead">{locale === "ar" ? "تفاصيل الشركة الموسعة (الشعار، سنة التأسيس، المشاريع المرتبطة) بانتظار اعتمادها من بيورمايندز." : "Extended company details (logo, founding year, associated projects) are awaiting approval from PureMinds."}</p>
          </div>
          <div>
            <Eyebrow>{t.ui.capabilitiesLinked}</Eyebrow>
            <ul className="world__list" style={{ ["--w-color" as any]: "var(--c-cyan)" }}>{caps.map((c) => <li key={c.slug}><Link href={href(locale, `capabilities/${c.slug}`)}>{c.name}</Link></li>)}</ul>
          </div>
        </div>
        <div className="wrap" style={{ marginTop: 64 }}>
          <Eyebrow>{locale === "ar" ? "بقية المنظومة" : "Rest of the ecosystem"}</Eyebrow>
          <ul className="eco__list">{all.filter((x) => x.slug !== slug).map((x) => <li key={x.slug}><Link className="eco__item" style={{ display: "block", height: "100%" }} href={href(locale, `ecosystem/${x.slug}`)}><h2>{x.name}</h2><p>{x.role}</p></Link></li>)}</ul>
          <p style={{ marginTop: 40 }}><CTA locale={locale}>{t.ui.start}</CTA></p>
        </div>
      </section>
    </>
  );
}
