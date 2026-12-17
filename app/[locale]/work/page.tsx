import type { Locale } from "@/lib/i18n";
import { projectHero } from "@/lib/content";
import { dict } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { workExplorerProps } from "@/lib/views";
import { Note, PageHero } from "@/components/ui/bits";
import WorkExplorer from "@/components/home/WorkExplorer";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "work", dict[locale].nav.work, dict[locale].home.workIntro);
}
export default async function Work({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale];
  return (
    <>
      <PageHero scene="events" eyebrow={t.nav.work} title={t.home.workTitle} intro={t.home.workIntro} {...projectHero("cop29-saudi-pavilion", locale)} />
      <section className="section" data-scene="ambient" style={{ paddingTop: 0 }}>
        <div className="wrap"><WorkExplorer {...workExplorerProps(locale)} /><Note locale={locale} /></div>
      </section>
    </>
  );
}
