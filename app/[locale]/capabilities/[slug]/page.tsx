import { mediaDims } from "@/lib/dims";
import type { Locale } from "@/lib/i18n";
import { dict, locales } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCapabilities, getEcosystem, getProjects } from "@/lib/content";
import { CTA, Eyebrow, PageHero, ProjectCard, Split } from "@/components/ui/bits";
import { notFound } from "next/navigation";
import Link from "next/link";
import { href } from "@/lib/i18n";

export const dynamicParams = false;
export function generateStaticParams() { return locales.flatMap((locale) => getCapabilities(locale).map((c) => ({ locale, slug: c.slug }))); }
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params; const c = getCapabilities(locale).find((x) => x.slug === slug)!;
  return meta(locale, `capabilities/${slug}`, c.name, c.intro.slice(0, 155), c.cover);
}
const CAT: Record<string, string[]> = { events: ["conferences-events", "exhibitions-booths"], campaigns: ["advertising-campaigns", "media-centers", "marketing-designs"], production: ["identities"] };
const COLORS: Record<string, string> = { cyan: "var(--c-cyan-hi)", amber: "var(--c-amber)", teal: "var(--c-teal)" };

export default async function Cap({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params; const t = dict[locale];
  const c = getCapabilities(locale).find((x) => x.slug === slug); if (!c) notFound();
  const eco = getEcosystem(locale).filter((e) => e.caps.includes(slug));
  const projects = getProjects(locale).filter((p) => CAT[slug]?.includes(p.category)).slice(0, 6);
  return (
    <div style={{ ["--accent" as any]: COLORS[c.color] }}>
      <PageHero scene={c.scene} n={c.world} eyebrow={c.short} title={c.name} intro={c.kicker} />
      <section className="section" data-scene={c.scene}>
        <div className="wrap two">
          <figure style={{ margin: 0 }} className="media-tile" data-reveal><img {...mediaDims(c.cover)} src={c.cover} alt="" /></figure>
          <div data-reveal><p className="lead" style={{ maxWidth: "none" }}>{c.intro}</p>{c.closing && <p className="kicker" style={{ marginTop: 24 }}>{c.closing}</p>}</div>
        </div>
      </section>
      <section className="section" data-scene={c.scene}>
        <div className="wrap">
          <Eyebrow>{t.ui.scope}</Eyebrow>
          <div data-stagger>{c.services.map((s, i) => <div className="svc" key={s}><span>0{i + 1}</span><p>{s}</p></div>)}</div>
        </div>
      </section>
      {eco.length > 0 && (
        <section className="section" data-scene="ecosystem">
          <div className="wrap">
            <Eyebrow>{locale === "ar" ? "شركات المنظومة المرتبطة" : "Ecosystem companies involved"}</Eyebrow>
            <div className="eco__list" data-stagger>{eco.map((e) => <Link key={e.slug} className="eco__item" href={href(locale, `ecosystem/${e.slug}`)}><span className={`badge ${e.relation === "owned" ? "badge--owned" : ""}`}>{e.relationLabel}</span><h2>{e.name}</h2><p>{e.desc}</p></Link>)}</div>
          </div>
        </section>
      )}
      {projects.length > 0 && (
        <section className="section" data-scene="events">
          <div className="wrap">
            <Split text={t.home.workTitle} className="chapter__title" />
            <div className="pgrid" style={{ marginTop: 48 }}>{projects.map((p) => <ProjectCard key={p.slug} p={p} locale={locale} />)}</div>
            <p style={{ marginTop: 40 }}><CTA locale={locale} to="work" variant="ghost">{t.ui.viewAll}</CTA></p>
          </div>
        </section>
      )}
      <section className="close" data-scene="impact"><div className="wrap"><Split text={t.home.closeTitle} className="close__title" /><p style={{ marginTop: 32 }}><CTA locale={locale}>{t.ui.start}</CTA></p></div></section>
    </div>
  );
}
