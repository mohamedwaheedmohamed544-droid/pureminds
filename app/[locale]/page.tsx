import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { dict, href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getAssets, getCapabilities, getCategories, getCompany, getEcosystem, getProjects, mediaDims } from "@/lib/content";
import { globeProps, workExplorerProps } from "@/lib/views";
import { Arrow, CTA, Eyebrow, Note, Split } from "@/components/ui/bits";
import WorkExplorer from "@/components/home/WorkExplorer";
import EcosystemNetwork from "@/components/home/EcosystemNetwork";
import GlobeExplorer from "@/components/home/GlobeExplorer";
import HeroHotspot from "@/components/home/HeroHotspot";
import ChapterRail from "@/components/ui/ChapterRail";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "");
}

const COLORS: Record<string, string> = { cyan: "var(--c-cyan-hi)", amber: "var(--c-amber)", teal: "var(--c-teal)", orange: "var(--c-orange)" };
const SCENES = ["hero", "connection", "gallery", "events", "ecosystem", "inside", "globe", "impact"];
// Real projects shown inside each service world (all from the profile)
const WORLD_PROJECTS: Record<string, string[]> = {
  events: ["gosh7", "cop29-saudi-pavilion", "world-defense-show-2024"],
  campaigns: ["kotler-awards", "digital-government-launches", "great-futures-ncc"],
  production: [],
};
// Three real projects shown at full width at the top of Selected Work (all from the profile)
const FEATURED = ["gosh7", "cop29-saudi-pavilion", "expo-2025-osaka"];

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = dict[locale]; const v = t.v3;
  const c = getCompany(locale);
  const caps = getCapabilities(locale);
  const eco = getEcosystem(locale);
  const assets = getAssets(locale);
  const projects = getProjects(locale);
  const cats = getCategories();
  const bySlug = (s: string) => projects.find((p) => p.slug === s)!;
  const stat = (id: string) => c.stats.find((s: any) => s.id === id)!;
  const metaOf = (p: ReturnType<typeof bySlug>) => [cats.find((x) => x.id === p.category)?.name[locale], p.year].filter(Boolean).join(" · ");
  const chapters = v.chapters.map((label, i) => ({ id: `chapter-${String(i + 1).padStart(2, "0")}`, n: String(i + 1).padStart(2, "0"), label, scene: SCENES[i], scenes: SCENES[i] === "events" ? caps.map((c) => c.scene) : undefined }));
  const word = "PUREMINDS".split("");
  const worlds = caps.map((cap, i) => ({ cap, n: "04", id: i === 0 ? "chapter-04" : `chapter-04-${cap.slug}`, first: i === 0 }));
  const featured = FEATURED.map(bySlug).filter(Boolean);
  const h1Label = locale === "ar" ? "بيورمايندز — مجموعة إبداعية سعودية متكاملة للتجارب والفعاليات والاتصال" : "PureMinds — integrated Saudi creative group for experiences, events and communication";

  return (
    <>
      <ChapterRail chapters={chapters} label={v.rail} />

      {/* 01 — The Creative Intelligence */}
      <section id="chapter-01" className="hero" data-scene="hero" aria-labelledby="hero-title" tabIndex={-1}>
        <HeroHotspot label={v.hotspot} />
        <div className="wrap">
          <Eyebrow n="01">{c.positioning}</Eyebrow>
          <h1 id="hero-title" className="hero__word" aria-label={h1Label}>
            {word.map((ch, i) => <span key={i} style={{ ["--i" as any]: i }} aria-hidden="true">{ch}</span>)}
            <span className="dot" style={{ ["--i" as any]: word.length }} aria-hidden="true">.</span>
          </h1>
          <div className="hero__row">
            <div>
              <p className="hero__line" lang="en" dir="ltr">{c.statementLatin}</p>
              <p className="hero__sub">{t.home.heroSub}</p>
            </div>
            <div className="hero__ctas">
              <a className="btn btn--primary" href="#chapter-02"><span>{v.explore}</span><Arrow /></a>
              <CTA locale={locale} variant="ghost">{t.ui.start}</CTA>
            </div>
          </div>
          <div className="hero__scroll" aria-hidden="true"><i />{t.ui.scroll}</div>
        </div>
      </section>

      {/* 02 — The Power of Connection */}
      <section id="chapter-02" className="chapter connect" data-scene="connection" aria-labelledby="connect-title" tabIndex={-1}>
        <div className="wrap">
          <Eyebrow n="02">{c.entity}</Eyebrow>
          <Split text={v.connectionTitle} className="chapter__title" />
          <p className="connect__about" data-reveal>{c.about}</p>
          <ol className="chain" data-stagger aria-label={v.connectionTitle}>{c.chain.map((s: string, i: number) => <li key={s}><span className="num">{String(i + 1).padStart(2, "0")}</span>{s}</li>)}</ol>
          <div className="kinetic" aria-label={locale === "ar" ? "أرقام من الملف التعريفي" : "Figures from the company profile"}>
            {["employees", "saudi", "sales", "ops", "studio"].map((id, i) => (
              <div className={`kinetic__fig kinetic__fig--${i}`} key={id} data-parallax={String(8 + i * 6)}>
                <span className="kinetic__v">{stat(id).value}</span><span className="kinetic__l">{c.statLabels[id]}</span>
              </div>
            ))}
          </div>
          <p className="connect__approach" data-reveal>{c.approach}</p>
        </div>
      </section>

      {/* 03 — Selected Work: real projects first, at full width */}
      <section id="chapter-03" className="chapter" data-scene="gallery" aria-labelledby="gallery-title" tabIndex={-1}>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="03">{t.nav.work}</Eyebrow><Split text={v.galleryTitle} className="chapter__title" /></div>
            <div data-reveal><p className="lead">{t.home.workIntro}</p><p style={{ marginTop: 20 }}><CTA locale={locale} to="work" variant="ghost">{t.ui.viewAll}</CTA></p></div>
          </div>
          <div className="feature">
            {featured.slice(0, 1).map((p) => (
              <Link key={p.slug} href={href(locale, `work/${p.slug}`)} className="feature__item" data-clip>
                <img src={p.cover} alt="" loading="lazy" {...mediaDims(p.cover)} />
                <span className="feature__cap"><strong>{p.title}</strong><small>{metaOf(p)}</small></span>
              </Link>
            ))}
            <div className="feature__row">
              {featured.slice(1).map((p) => (
                <Link key={p.slug} href={href(locale, `work/${p.slug}`)} className="feature__item" data-clip>
                  <img src={p.cover} alt="" loading="lazy" {...mediaDims(p.cover)} />
                  <span className="feature__cap"><strong>{p.title}</strong><small>{metaOf(p)}</small></span>
                </Link>
              ))}
            </div>
          </div>
          <WorkExplorer {...(() => { const w = workExplorerProps(locale); return { ...w, labels: { ...w.labels, immersive: v.immersive, grid: v.grid, prev: v.prev, next: v.next } }; })()} mode="track" />
          <Note locale={locale} />
        </div>
      </section>

      {/* 04 — The three worlds, one chapter (service system lead-in from profile p. 14) */}
      <div className="wrap system" data-reveal>
        <p className="eyebrow"><bdi>{c.system.title}</bdi></p>
        <p className="system__kicker">{c.system.kicker}</p>
        <p className="system__body">{c.system.body}</p>
      </div>
      {worlds.map(({ cap, n, id, first }) => {
        const real = (WORLD_PROJECTS[cap.slug] || []).map(bySlug).filter(Boolean);
        return (
          <section key={cap.slug} id={id} className={`chapter world2 world2--${cap.slug}`} data-scene={cap.scene} style={{ ["--w-color" as any]: COLORS[cap.color] }} aria-labelledby={`${id}-t`} tabIndex={-1}>
            {first && <span className="chapter__num" aria-hidden="true">{n}</span>}
            <div className="wrap world2__grid">
              <div className="world2__text">
                <Eyebrow n={n}>{v.worldLabel} {cap.world}</Eyebrow>
                <h2 id={`${id}-t`} className="world2__title" data-reveal>{cap.name}</h2>
                <p className="world2__kicker" data-reveal>{cap.kicker}</p>
                <p className="world2__intro" data-reveal>{cap.intro}</p>
                <ul className="world__list" data-stagger>{cap.services.map((s) => <li key={s}>{s.split(":")[0]}</li>)}</ul>
                <Link className="link" href={href(locale, `capabilities/${cap.slug}`)}>{t.ui.learnMore}<span className="sr"> — {cap.name}</span><Arrow /></Link>
              </div>
              <div className="world2__media">
                <p className="world2__label" aria-hidden="true">{v.conceptToReal}</p>
                {cap.slug === "production" ? (
                  <div className="reveal-stack">
                    {[{ src: "/media/studio-stage.webp", cap: assets.studio.name }, { src: "/media/pure-daily.webp", cap: "PURE DAILY" }, { src: "/media/pure-post.webp", cap: "PURE POST" }].map((m, i) => (
                      <figure key={m.src} className="reveal-card" data-clip style={{ ["--i" as any]: i }}><span className="blueprint" aria-hidden="true" /><img src={m.src} alt={m.cap} loading="lazy" {...mediaDims(m.src)} /><figcaption>{m.cap}</figcaption></figure>
                    ))}
                  </div>
                ) : (
                  <div className="reveal-stack">
                    {real.map((p, i) => (
                      <Link key={p.slug} href={href(locale, `work/${p.slug}`)} className="reveal-card" data-clip style={{ ["--i" as any]: i }}>
                        <span className="blueprint" aria-hidden="true" /><img src={p.cover} alt="" loading="lazy" {...mediaDims(p.cover)} /><span className="reveal-card__cap"><strong>{p.title}</strong><small>{metaOf(p)}</small></span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* 05 — The Connected Ecosystem */}
      <section id="chapter-05" className="chapter" data-scene="ecosystem" aria-labelledby="eco-title" tabIndex={-1}>
        <span className="chapter__num" aria-hidden="true">05</span>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="05">{t.nav.ecosystem}</Eyebrow><Split text={t.home.ecoTitle} className="chapter__title" /></div>
            <p className="lead" data-reveal>{t.home.ecoIntro}</p>
          </div>
          <EcosystemNetwork locale={locale} items={eco} capNames={Object.fromEntries(caps.map((x) => [x.slug, x.name]))} labels={{ select: t.ui.select, caps: t.ui.capabilitiesLinked, more: t.ui.learnMore, core: "PureMinds" }} />
        </div>
      </section>

      {/* 06 — Inside PureMinds (with the people) */}
      <section id="chapter-06" className="chapter" data-scene="inside" aria-labelledby="inside-title" tabIndex={-1}>
        <span className="chapter__num" aria-hidden="true">06</span>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="06">{t.nav.inside}</Eyebrow><Split text={t.home.insideTitle} className="chapter__title" /></div>
            <p className="lead" data-reveal>{t.home.insideIntro}</p>
          </div>
          <div className="inside">
            <figure className="inside__hero" style={{ margin: 0 }} data-clip>
              <img src="/media/studio-stage.webp" alt={assets.studio.name} loading="lazy" {...mediaDims("/media/studio-stage.webp")} />
              <figcaption className="inside__cap"><span className="big num">300 m²</span><p style={{ fontWeight: 700, fontSize: "var(--t-xl)" }}>{assets.studio.name}</p><p style={{ color: "var(--fg-2)", maxWidth: "48ch" }}>{assets.studio.desc}</p></figcaption>
            </figure>
            <div className="inside__side" data-stagger>
              <figure className="media-tile" style={{ margin: 0 }}><img src="/media/pure-daily.webp" alt="" loading="lazy" {...mediaDims("/media/pure-daily.webp")} /><figcaption>PURE DAILY</figcaption></figure>
              <figure className="media-tile" style={{ margin: 0 }}><img src="/media/pure-post.webp" alt="" loading="lazy" {...mediaDims("/media/pure-post.webp")} /><figcaption>PURE POST</figcaption></figure>
            </div>
          </div>
          <ul className="units" data-stagger>{assets.units.slice(2).map((u) => <li key={u.id} className="unit"><h3>{u.name}</h3><p>{u.desc}</p></li>)}</ul>
          <p className="note">{t.ui.conceptual}</p>
          <div className="inside__people">
            <figure className="media-tile" style={{ margin: 0 }}><img src="/media/team-kaqa.webp" alt={locale === "ar" ? "فريق بيورمايندز" : "The PureMinds team"} loading="lazy" {...mediaDims("/media/team-kaqa.webp")} /></figure>
            <div><h3>{t.home.peopleTitle}</h3><p className="lead">{t.home.peopleIntro}</p><p style={{ marginTop: 20 }}><CTA locale={locale} to="people" variant="ghost">{t.nav.people}</CTA></p></div>
          </div>
        </div>
      </section>

      {/* 07 — Global Impact */}
      <section id="chapter-07" className="chapter" data-scene="globe" aria-labelledby="foot-title" tabIndex={-1}>
        <span className="chapter__num" aria-hidden="true">07</span>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="07">{t.nav.footprint}</Eyebrow><Split text={t.home.footTitle} className="chapter__title" /></div>
            <p className="lead" data-reveal>{t.home.footIntro}</p>
          </div>
          <GlobeExplorer {...globeProps(locale)} />
          <p className="note">{locale === "ar" ? "تشير المواقع إلى أماكن تنفيذ المشاريع والمشاركات، ولا تعني وجود مكاتب دائمة." : "Locations show where projects and participations took place — not permanent offices."}</p>
        </div>
      </section>

      {/* 08 — The Impact */}
      <section id="chapter-08" className="close" data-scene="impact" aria-labelledby="close-title" tabIndex={-1}>
        <div className="wrap">
          <Eyebrow n="08">{v.chapters[7]}</Eyebrow>
          {/* Tagline exactly as printed in the company profile (p. 95) — no invented slogan */}
          <h2 id="close-title" className="close__title" data-split aria-label={c.tagline}>{(c.tagline as string).split(" ").map((w: string, i: number, a: string[]) => <span key={i}><span className="w" aria-hidden="true"><span>{w}</span></span>{i < a.length - 1 ? " " : ""}</span>)}</h2>
          <p className="close__intro" data-reveal>{t.home.closeIntro}</p>
          <p data-reveal><CTA locale={locale}>{t.ui.start}</CTA></p>
          <nav className="close__grid" aria-label={locale === "ar" ? "طرق التواصل" : "Ways to engage"}>
            <Link className="close__item" href={href(locale, "start-a-project")}><span>01</span><strong>{t.ui.start}</strong></Link>
            <Link className="close__item" href={`${href(locale, "contact")}?topic=proposal`}><span>02</span><strong>{t.ui.proposal}</strong></Link>
            <Link className="close__item" href={href(locale, "contact")}><span>03</span><strong>{v.contactUs}</strong></Link>
            <Link className="close__item" href={href(locale, "work")}><span>04</span><strong>{v.exploreWork}</strong></Link>
            <span className="close__item" aria-disabled="true"><span>05</span><strong>{t.ui.downloadProfile}<br /><small style={{ color: "var(--fg-3)", fontWeight: 400 }}>{t.ui.profilePending}</small></strong></span>
          </nav>
        </div>
      </section>
    </>
  );
}
