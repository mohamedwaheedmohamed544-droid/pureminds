import { mediaDims } from "@/lib/dims";
import type { Locale } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getAwards, getCompany, getLeaders, getValues } from "@/lib/content";
import { CTA, Eyebrow, PageHero } from "@/components/ui/bits";
import Review from "@/components/ui/Review";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "people", dict[locale].home.peopleTitle, dict[locale].home.peopleIntro, "/media/team-kaqa.webp");
}
const COLORS: Record<string, string> = { cyan: "var(--c-cyan-hi)", amber: "var(--c-amber)", teal: "var(--c-teal)", orange: "var(--c-orange)" };
export default async function People({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale]; const c = getCompany(locale); const ar = locale === "ar";
  return (
    <>
      <PageHero scene="people" eyebrow={t.nav.people} title={t.home.peopleTitle} intro={t.home.peopleIntro} />
      <section className="section" data-scene="people">
        <div className="wrap">
          <div className="stats" data-stagger>{["employees", "saudi", "sales", "ops"].map((id) => { const s = c.stats.find((x: any) => x.id === id); return <div className="stat" key={id}><span className="stat__v">{s.value}</span><p className="stat__l">{c.statLabels[id]}</p></div>; })}</div>
          <div className="people" style={{ marginTop: 64 }}>
            <figure className="people__img" style={{ margin: 0 }}><img {...mediaDims("/media/team-kaqa.webp")} src="/media/team-kaqa.webp" alt={ar ? "فريق بيورمايندز" : "The PureMinds team"} loading="lazy" /></figure>
            <div className="people__body"><figure style={{ margin: 0 }} className="media-tile"><img {...mediaDims("/media/office.webp")} src="/media/office.webp" alt={ar ? "بيئة العمل في بيورمايندز" : "The PureMinds workplace"} loading="lazy" /></figure>
              <p className="lead" style={{ maxWidth: "none" }}>{ar ? "نخبة من العقول الشغوفة — 90% منهم كوادر وطنية — تعمل في بيئة حاصلة على شهادة Great Place To Work." : "A collective of passionate minds — 90% Saudi talent — working in a Great Place To Work–certified environment."}</p></div>
          </div>
        </div>
      </section>
      <section className="section" data-scene="ambient">
        <div className="wrap">
          <Eyebrow>{ar ? "القيادة" : "Leadership"}</Eyebrow>
          <div className="leaders" data-stagger>{getLeaders(locale).map((l) => <div className="leader" key={l.id}><img {...mediaDims(l.photo)} src={l.photo} alt={l.name} loading="lazy" /><h3>{l.name}</h3><p>{l.title}</p></div>)}</div>
          <Review><b>Leadership</b><span>Bios in the profile are Lorem Ipsum — withheld. Abdullah Al-Sulaim is "Chairman" on p. 5 and "General Manager" on p. 95. Confirm titles and English spellings.</span></Review>
        </div>
      </section>
      <section className="section" data-scene="people">
        <div className="wrap">
          <Eyebrow>{ar ? "قيمنا" : "Values"}</Eyebrow>
          <div className="values" data-stagger>{getValues(locale).map((v) => <div className="value" key={v.id} style={{ ["--v" as any]: COLORS[v.color] }}><h3>{v.name}</h3><ul>{v.metrics.map(([n, l]) => <li key={l}><span>{l}</span><b>{n}</b></li>)}</ul></div>)}</div>
        </div>
      </section>
      <section className="section" data-scene="impact">
        <div className="wrap">
          <Eyebrow>{ar ? "الجوائز والاعتمادات" : "Awards & accreditations"}</Eyebrow>
          <div className="awards" data-stagger>{getAwards(locale).map((a) => <div className="award" key={a.id}><h3>{a.name}</h3><p>{a.detail}</p><time>{a.date}</time></div>)}</div>
          <p style={{ marginTop: 48, display: "flex", gap: 12, flexWrap: "wrap" }}><CTA locale={locale} to="careers" variant="ghost">{t.nav.careers}</CTA></p>
        </div>
      </section>
    </>
  );
}
