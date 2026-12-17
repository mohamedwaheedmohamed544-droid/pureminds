import { mediaDims } from "@/lib/dims";
import type { Locale } from "@/lib/i18n";
import { dict, href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCompany } from "@/lib/content";
import { CTA, PageHero } from "@/components/ui/bits";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "careers", dict[locale].nav.careers);
}
export default async function Careers({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale]; const c = getCompany(locale); const ar = locale === "ar";
  return (<>
    <PageHero scene="people" eyebrow={t.nav.careers} title={ar ? "لكل تجربة استثنائية… فريق استثنائي" : "Every exceptional experience needs an exceptional team"} intro={ar ? "انضم إلى أكثر من 275 موظفًا — 90% منهم كوادر وطنية — في بيئة عمل حاصلة على شهادة Great Place To Work." : "Join 275+ people — 90% Saudi talent — in a Great Place To Work–certified environment."} />
    <section className="section" data-scene="people" style={{ paddingTop: 0 }}><div className="wrap two">
      <figure className="media-tile" style={{ margin: 0 }}><img {...mediaDims("/media/team-grid.webp")} src="/media/team-grid.webp" alt={ar ? "فريق بيورمايندز" : "PureMinds team"} loading="lazy" style={{ objectPosition: "top" }} /></figure>
      <div className="prose">
        <h2>{ar ? "الوظائف المتاحة" : "Open positions"}</h2>
        <p>{ar ? "لا توجد وظائف منشورة حاليًا. تُدار الإعلانات الوظيفية من نظام إدارة المحتوى." : "There are no published openings right now. Job listings are managed from the CMS."}</p>
        <p>{ar ? "للتقديم العام، تواصل معنا عبر نموذج التواصل واختر موضوع «الوظائف»." : "For general applications, use the contact form and choose the “Careers” topic."}</p>
        <p><a className="btn btn--primary" href={`${href(locale, "contact")}?topic=careers`}>{t.contact.topics.careers}</a></p>
      </div>
    </div></section>
  </>);
}
