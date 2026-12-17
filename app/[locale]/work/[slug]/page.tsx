import { mediaDims } from "@/lib/dims";
import { notFound } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { dict, locales } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCategories, getProject, getProjects, getSectors } from "@/lib/content";
import { CTA, Eyebrow, Note, ProjectCard } from "@/components/ui/bits";
import Review from "@/components/ui/Review";

export const dynamicParams = false;
export function generateStaticParams() { return locales.flatMap((locale) => getProjects(locale).map((p) => ({ locale, slug: p.slug }))); }
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params; const p = getProject(locale, slug)!; return meta(locale, `work/${slug}`, p.title, undefined, p.cover);
}
const SCENE: Record<string, string> = { energy: "campaigns", government: "events", aviation: "globe", defense: "events", industry: "production", education: "people", economy: "ecosystem", urban: "inside", technology: "campaigns" };

export default async function Case({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params; const t = dict[locale];
  const p = getProject(locale, slug); if (!p) notFound();
  const cat = getCategories().find((c) => c.id === p.category)?.name[locale];
  const sec = getSectors().find((s) => s.id === p.sector)?.name[locale];
  const related = getProjects(locale).filter((x) => x.slug !== p.slug && (x.sector === p.sector || x.category === p.category)).slice(0, 3);
  const missing = ["challenge", "objectives", "approach", "methodology", "outcomes", "video"].filter((k) => !(p as any)[k]);
  const caseFields: [string, string | null][] = [[locale === "ar" ? "التحدي" : "Challenge", p.challenge], [locale === "ar" ? "الأهداف" : "Objectives", p.objectives], [locale === "ar" ? "النهج الإبداعي" : "Creative approach", p.approach], [locale === "ar" ? "منهجية التنفيذ" : "Execution", p.methodology], [locale === "ar" ? "النتائج" : "Outcomes", p.outcomes]];
  const published = caseFields.filter(([, v]) => v);
  const ld = { "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, creator: { "@type": "Organization", name: "PureMinds" }, ...(p.year ? { dateCreated: String(p.year) } : {}), image: p.cover };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className="case-hero" data-scene={SCENE[p.sector] || "events"}>
        <div className="case-hero__img"><img {...mediaDims(p.cover)} src={p.cover} alt="" data-parallax="8" /></div>
        <div className="wrap">
          <Eyebrow>{cat}</Eyebrow>
          <h1 data-reveal>{p.title}</h1>
          <dl className="facts" data-stagger>
            {p.client && <div><dt>{t.ui.client}</dt><dd>{p.client}</dd></div>}
            <div><dt>{t.ui.sector}</dt><dd>{sec}</dd></div>
            {p.year && <div><dt>{t.ui.year}</dt><dd className="num">{p.year}</dd></div>}
            {p.location && <div><dt>{t.ui.location}</dt><dd>{p.location[locale]}</dd></div>}
            {p.scope.length > 0 && <div><dt>{t.ui.scope}</dt><dd>{p.scope.join(locale === "ar" ? "، " : ", ")}</dd></div>}
          </dl>
        </div>
      </header>
      <section className="section" data-scene={SCENE[p.sector] || "events"}>
        <div className="wrap">
          <Review>
            <b>Editorial review — {p.slug}</b>
            <span>Verification: {p.verification} · Source pages: {p.sourcePages?.join(", ")}</span>
            <span>Unpublished (missing) fields: {missing.join(", ") || "none"}</span>
            {!p.year && <span>Year not stated in profile.</span>}
            {!p.client && <span>Client/organisation not stated in profile caption.</span>}
            {!p.scope.length && <span>PureMinds' scope of services not stated — confirm before publishing.</span>}
          </Review>
          {published.length > 0 ? (
            <div className="prose">{published.map(([k, v]) => <div key={k}><h2>{k}</h2><p>{v}</p></div>)}</div>
          ) : (
            <p className="lead" data-reveal style={{ maxWidth: "60ch" }}>{t.ui.caseInPrep}</p>
          )}
          <h2 className="eyebrow" style={{ marginTop: 64 }}>{t.ui.gallery}</h2>
          <div className="gallery" data-stagger>
            {p.gallery.map((g, i) => <figure key={g}><img {...mediaDims(g)} src={g} alt={`${p.title} — ${i + 1}`} loading="lazy" width={1600} height={900} /></figure>)}
          </div>
          <Note locale={locale} />
        </div>
      </section>
      {related.length > 0 && (
        <section className="section" data-scene="ambient">
          <div className="wrap">
            <Eyebrow>{t.ui.related}</Eyebrow>
            <div className="pgrid">{related.map((r) => <ProjectCard key={r.slug} p={r} locale={locale} />)}</div>
            <p style={{ marginTop: 48, display: "flex", gap: 12, flexWrap: "wrap" }}><CTA locale={locale} to="work" variant="ghost">{t.ui.viewAll}</CTA><CTA locale={locale}>{t.ui.start}</CTA></p>
          </div>
        </section>
      )}
    </article>
  );
}
