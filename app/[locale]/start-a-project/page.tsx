import type { Locale } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCompany } from "@/lib/content";
import { PageHero } from "@/components/ui/bits";
import BriefBuilder from "@/components/forms/BriefBuilder";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "start-a-project", dict[locale].brief.title, dict[locale].brief.intro);
}
export default async function Start({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale];
  return (<>
    <PageHero scene="impact" eyebrow={t.nav.start} title={t.home.closeTitle} intro={t.brief.intro} />
    <section className="section" data-scene="impact" style={{ paddingTop: 0 }}><div className="wrap"><BriefBuilder locale={locale} email={getCompany(locale).contact.email} /></div></section>
  </>);
}
