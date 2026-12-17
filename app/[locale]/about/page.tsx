import type { Locale } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCompany, getValues, getWhy, projectHero } from "@/lib/content";
import { CTA, Eyebrow, PageHero, Split } from "@/components/ui/bits";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "about", dict[locale].nav.about, getCompany(locale).about.slice(0, 155));
}
const COLORS: Record<string, string> = { cyan: "var(--c-cyan-hi)", amber: "var(--c-amber)", teal: "var(--c-teal)", orange: "var(--c-orange)" };

export default async function About({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale]; const c = getCompany(locale);
  return (
    <>
      <PageHero scene="hero" eyebrow={c.positioning} title={c.statement} intro={c.about} {...projectHero("king-abdulaziz-quality-award", locale)} />
      <section className="section" data-scene="ambient">
        <div className="wrap two">
          <div><Eyebrow n="01">{locale === "ar" ? "كيف نعمل" : "How we work"}</Eyebrow><Split text={locale === "ar" ? "من الفكرة إلى الأثر" : "From imagination to impact"} className="chapter__title" /></div>
          <div data-reveal><p className="lead" style={{ maxWidth: "none" }}>{c.approach}</p>
            <ol className="process" style={{ marginTop: 32 }}>{c.chain.map((s: string) => <li key={s}>{s}</li>)}</ol></div>
        </div>
      </section>
      <section className="section" data-scene="ecosystem">
        <div className="wrap">
          <Eyebrow n="02">{locale === "ar" ? "لماذا بيورمايندز؟" : "Why PureMinds?"}</Eyebrow>
          <div className="eco__list" data-stagger>
            {getWhy(locale).map((w, i) => <div className="eco__item" key={w.title}><span className="num" style={{ color: "var(--c-cyan-hi)" }}>0{i + 1}</span><h2>{w.title}</h2><p>{w.body}</p></div>)}
          </div>
        </div>
      </section>
      <section className="section" data-scene="people">
        <div className="wrap">
          <Eyebrow n="03">{locale === "ar" ? "قيمنا" : "Our values"}</Eyebrow>
          <div className="values" data-stagger>
            {getValues(locale).map((v) => (
              <div className="value" key={v.id} style={{ ["--v" as any]: COLORS[v.color] }}>
                <h3>{v.name}</h3><ul>{v.metrics.map(([n, l]) => <li key={l}><span>{l}</span><b>{n}</b></li>)}</ul>
              </div>
            ))}
          </div>
          <div className="stats" style={{ marginTop: 64 }} data-stagger>
            {c.stats.filter((s: any) => s.verification !== "conflict").map((s: any) => <div className="stat" key={s.id}><span className="stat__v">{s.value}</span><p className="stat__l">{c.statLabels[s.id]}</p></div>)}
          </div>
          <p style={{ marginTop: 48, display: "flex", gap: 12, flexWrap: "wrap" }}><CTA locale={locale} to="people" variant="ghost">{t.nav.people}</CTA><CTA locale={locale}>{t.ui.start}</CTA></p>
        </div>
      </section>
    </>
  );
}
