import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { dict, href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCapabilities, getEcosystem, mediaDims, getAssets } from "@/lib/content";
import { PageHero, Eyebrow } from "@/components/ui/bits";
import EcosystemNetwork from "@/components/home/EcosystemNetwork";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "ecosystem", dict[locale].home.ecoTitle, dict[locale].home.ecoIntro);
}
export default async function Eco({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale]; const eco = getEcosystem(locale); const caps = getCapabilities(locale);
  return (
    <>
      <PageHero scene="ecosystem" eyebrow={t.nav.ecosystem} title={t.home.ecoTitle} intro={t.home.ecoIntro} image={{ src: "/media/studio-stage.webp", alt: getAssets(locale).studio.name, ...(mediaDims("/media/studio-stage.webp") as { width: number; height: number }) }} credit={getAssets(locale).studio.name} />
      <section className="section" data-scene="ecosystem">
        <div className="wrap">
          <h2 className="sr">{locale === "ar" ? "خريطة المنظومة" : "Ecosystem map"}</h2>
          <EcosystemNetwork locale={locale} items={eco} capNames={Object.fromEntries(caps.map((x) => [x.slug, x.name]))} labels={{ select: t.ui.select, caps: t.ui.capabilitiesLinked, more: t.ui.learnMore, core: "PureMinds" }} />
          <Eyebrow>{t.ui.list}</Eyebrow>
          <ul className="eco__list" data-stagger>
            {eco.map((e) => <li key={e.slug}><Link className="eco__item" style={{ display: "block", height: "100%" }} href={href(locale, `ecosystem/${e.slug}`)}><span className={`badge ${e.relation === "owned" ? "badge--owned" : ""}`}>{e.relationLabel}</span><h2>{e.name}</h2><p className="kicker" style={{ fontSize: "var(--t-sm)" }}>{e.role}</p><p>{e.desc}</p></Link></li>)}
          </ul>
          <p className="note">{locale === "ar" ? "التصنيف (مملوكة/شريك) كما ورد في الملف التعريفي." : "Owned/partner labels as stated in the company profile."}</p>
        </div>
      </section>
    </>
  );
}
