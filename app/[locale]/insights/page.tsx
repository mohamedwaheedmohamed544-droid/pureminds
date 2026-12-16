import type { Locale } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { CTA, PageHero } from "@/components/ui/bits";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "insights", dict[locale].nav.insights);
}
export default async function Insights({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale]; const ar = locale === "ar";
  return (<>
    <PageHero scene="campaigns" eyebrow={t.nav.insights} title={ar ? "رؤى من داخل التجربة" : "Insights from inside the experience"} intro={ar ? "مقالات ودراسات وآراء حول الفعاليات والاتصال والإنتاج الإبداعي." : "Articles, studies and perspectives on events, communications and creative production."} />
    <section className="section" data-scene="ambient" style={{ paddingTop: 0 }}><div className="wrap">
      <p className="empty">{ar ? "لا توجد مقالات منشورة بعد. يُدار هذا القسم من نظام إدارة المحتوى ويظهر المحتوى فور نشره." : "No articles have been published yet. This section is managed from the CMS and will populate as soon as content is published."}</p>
      <CTA locale={locale} to="contact" variant="ghost">{t.nav.contact}</CTA>
    </div></section>
  </>);
}
