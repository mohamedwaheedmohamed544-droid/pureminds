import type { Locale } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { globeProps } from "@/lib/views";
import { PageHero } from "@/components/ui/bits";
import GlobeExplorer from "@/components/home/GlobeExplorer";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "footprint", dict[locale].nav.footprint, dict[locale].home.footIntro);
}
export default async function Foot({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale];
  return (
    <>
      <PageHero scene="globe" eyebrow={t.nav.footprint} title={t.home.footTitle} intro={t.home.footIntro} />
      <section className="section" data-scene="globe" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <GlobeExplorer {...globeProps(locale)} />
          <p className="note">{locale === "ar" ? "تشير المواقع إلى أماكن تنفيذ المشاريع والمشاركات، ولا تعني وجود مكاتب دائمة لبيورمايندز فيها." : "Locations show where projects and participations took place — they do not indicate permanent PureMinds offices."}</p>
        </div>
      </section>
    </>
  );
}
