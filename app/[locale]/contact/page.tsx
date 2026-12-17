import type { Locale } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCompany, projectHero } from "@/lib/content";
import { Eyebrow, PageHero } from "@/components/ui/bits";
import ContactForm from "@/components/forms/ContactForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "contact", dict[locale].contact.title, dict[locale].contact.intro);
}
export default async function Contact({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale]; const c = getCompany(locale);
  return (<>
    <PageHero scene="globe" eyebrow={t.nav.contact} title={t.contact.title} intro={t.contact.intro} {...projectHero("international-engineering-conference-3", locale)} />
    <section className="section" data-scene="ambient" style={{ paddingTop: 0 }}>
      <div className="wrap brief">
        <ContactForm locale={locale} email={c.contact.email} />
        <aside className="panel brief__aside">
          <Eyebrow>{t.ui.bd}</Eyebrow>
          <dl className="review-list">
            <dt>{t.ui.email}</dt><dd><a className="link" href={`mailto:${c.contact.email}`} dir="ltr">{c.contact.email}</a></dd>
            <dt>{t.ui.phone}</dt><dd><a className="link" href={`tel:${c.contact.phone}`} dir="ltr">+966 11 485 6188</a></dd>
            {c.contact.address && <><dt>{t.contact.address}</dt><dd>{c.contact.address}</dd></>}
          </dl>
        </aside>
      </div>
    </section>
  </>);
}
