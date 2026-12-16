import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { dict, href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getAssets, getAwards, getCapabilities, getCompany, getEcosystem, getLeaders, getValues } from "@/lib/content";
import { globeProps, workExplorerProps } from "@/lib/views";
import { Arrow, CTA, Eyebrow, Note, Split } from "@/components/ui/bits";
import WorkExplorer from "@/components/home/WorkExplorer";
import EcosystemNetwork from "@/components/home/EcosystemNetwork";
import GlobeExplorer from "@/components/home/GlobeExplorer";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "");
}

const COLORS: Record<string, string> = { cyan: "var(--c-cyan-hi)", amber: "var(--c-amber)", teal: "var(--c-teal)", orange: "var(--c-orange)" };

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = dict[locale];
  const c = getCompany(locale);
  const caps = getCapabilities(locale);
  const eco = getEcosystem(locale);
  const assets = getAssets(locale);
  const values = getValues(locale);
  const awards = getAwards(locale);
  const leaders = getLeaders(locale);
  const stat = (id: string) => c.stats.find((s: any) => s.id === id)!;
  const word = "PUREMINDS".split("");

  return (
    <>
      {/* 01 — Enter PureMinds */}
      <section className="hero" data-scene="hero" aria-labelledby="hero-title">
        <div className="wrap">
          <Eyebrow n="01">{t.home.heroEyebrow}</Eyebrow>
          <h1 id="hero-title" className="hero__word" aria-label="PureMinds">
            {word.map((ch, i) => <span key={i} style={{ ["--i" as any]: i }} aria-hidden="true">{ch}</span>)}
            <span className="dot" style={{ ["--i" as any]: word.length }} aria-hidden="true">.</span>
          </h1>
          <div className="hero__row">
            <div>
              <p className="hero__line">{t.home.heroLine}</p>
              <p className="hero__sub">{t.home.heroSub}</p>
              <ol className="process" aria-label={locale === "ar" ? "من الفكرة إلى الأثر" : "From imagination to impact"}>
                {t.home.process.map((s) => <li key={s}>{s}</li>)}
              </ol>
            </div>
            <div className="hero__ctas">
              <a className="btn btn--primary" href="#worlds"><span>{t.ui.explore}</span><Arrow /></a>
              <CTA locale={locale} variant="ghost">{t.ui.start}</CTA>
            </div>
          </div>
          <div className="hero__scroll" aria-hidden="true"><i />{t.ui.scroll}</div>
        </div>
      </section>

      {/* 02 — Three Worlds */}
      <section id="worlds" className="chapter" aria-labelledby="worlds-title" data-scene="ambient">
        <span className="chapter__num" aria-hidden="true">02</span>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="02">{t.ui.worlds}</Eyebrow><Split text={t.home.worldsTitle} className="chapter__title" /></div>
            <p className="lead" data-reveal>{t.home.worldsIntro}</p>
          </div>
        </div>
        <div className="wrap worlds">
          {caps.map((cap, i) => (
            <article key={cap.slug} className="world" data-scene={cap.scene} style={{ ["--w-color" as any]: COLORS[cap.color] }} aria-labelledby={`w-${cap.slug}`}>
              <span className="world__n">{locale === "ar" ? "العالم" : "WORLD"} {cap.world}</span>
              <div data-reveal>
                <h3 id={`w-${cap.slug}`} className="world__title">{cap.name}</h3>
                <p className="world__kicker">{cap.kicker}</p>
                <ul className="world__list">{cap.services.slice(0, 4).map((s) => <li key={s}>{s.split(":")[0]}</li>)}</ul>
                <Link className="link" href={href(locale, `capabilities/${cap.slug}`)}>{t.ui.learnMore}<span className="sr"> — {cap.name}</span><Arrow /></Link>
              </div>
              <figure className="world__media" data-reveal data-delay="0.1" style={{ margin: 0 }}>
                <img src={cap.cover} alt="" loading={i === 0 ? "eager" : "lazy"} data-parallax="10" />
              </figure>
            </article>
          ))}
        </div>
      </section>

      {/* 03 — Selected Work */}
      <section className="chapter" data-scene="events" aria-labelledby="work-title">
        <span className="chapter__num" aria-hidden="true">03</span>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="03">{t.nav.work}</Eyebrow><Split text={t.home.workTitle} className="chapter__title" /></div>
            <div data-reveal><p className="lead">{t.home.workIntro}</p><p style={{ marginTop: 20 }}><CTA locale={locale} to="work" variant="ghost">{t.ui.viewAll}</CTA></p></div>
          </div>
          <WorkExplorer {...workExplorerProps(locale, { featuredOnly: true })} mode="track" />
          <Note locale={locale} />
        </div>
      </section>

      {/* 04 — Ecosystem */}
      <section className="chapter" data-scene="ecosystem" aria-labelledby="eco-title">
        <span className="chapter__num" aria-hidden="true">04</span>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="04">{t.nav.ecosystem}</Eyebrow><Split text={t.home.ecoTitle} className="chapter__title" /></div>
            <p className="lead" data-reveal>{t.home.ecoIntro}</p>
          </div>
          <EcosystemNetwork locale={locale} items={eco} capNames={Object.fromEntries(caps.map((x) => [x.slug, x.name]))}
            labels={{ select: t.ui.select, caps: t.ui.capabilitiesLinked, more: t.ui.learnMore, core: "PureMinds" }} />
        </div>
      </section>

      {/* 05 — Inside PureMinds */}
      <section className="chapter" data-scene="inside" aria-labelledby="inside-title">
        <span className="chapter__num" aria-hidden="true">05</span>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="05">{t.nav.inside}</Eyebrow><Split text={t.home.insideTitle} className="chapter__title" /></div>
            <p className="lead" data-reveal>{t.home.insideIntro}</p>
          </div>
          <div className="inside">
            <figure className="inside__hero" style={{ margin: 0 }} data-reveal>
              <img src="/media/studio-stage.webp" alt={assets.studio.name} loading="lazy" />
              <figcaption className="inside__cap">
                <span className="big num">300 m²</span>
                <p style={{ fontWeight: 700, fontSize: "var(--t-xl)" }}>{assets.studio.name}</p>
                <p style={{ color: "var(--fg-2)", maxWidth: "48ch" }}>{assets.studio.desc}</p>
              </figcaption>
            </figure>
            <div className="inside__side" data-stagger>
              <figure className="media-tile" style={{ margin: 0 }}><img src="/media/pure-daily.webp" alt="" loading="lazy" /><figcaption>PURE DAILY</figcaption></figure>
              <figure className="media-tile" style={{ margin: 0 }}><img src="/media/pure-post.webp" alt="" loading="lazy" /><figcaption>PURE POST</figcaption></figure>
            </div>
          </div>
          <ul className="units" data-stagger>
            {assets.units.slice(2).map((u) => <li key={u.id} className="unit"><h3>{u.name}</h3><p>{u.desc}</p></li>)}
          </ul>
          <p style={{ marginTop: 28 }}><CTA locale={locale} to="inside" variant="ghost">{t.nav.inside}</CTA></p>
        </div>
      </section>

      {/* 06 — Global Footprint */}
      <section className="chapter" data-scene="globe" aria-labelledby="foot-title">
        <span className="chapter__num" aria-hidden="true">06</span>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="06">{t.nav.footprint}</Eyebrow><Split text={t.home.footTitle} className="chapter__title" /></div>
            <p className="lead" data-reveal>{t.home.footIntro}</p>
          </div>
          <GlobeExplorer {...globeProps(locale)} />
        </div>
      </section>

      {/* 07 — People */}
      <section className="chapter" data-scene="people" aria-labelledby="people-title">
        <span className="chapter__num" aria-hidden="true">07</span>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="07">{t.nav.people}</Eyebrow><Split text={t.home.peopleTitle} className="chapter__title" /></div>
            <p className="lead" data-reveal>{t.home.peopleIntro}</p>
          </div>
          <div className="stats" data-stagger>
            {["employees", "saudi", "sales", "ops"].map((id) => (
              <div className="stat" key={id}><span className="stat__v">{stat(id).value}</span><p className="stat__l">{c.statLabels[id]}</p></div>
            ))}
          </div>
          <div className="people" style={{ marginTop: 48 }}>
            <figure className="people__img" style={{ margin: 0 }} data-reveal><img src="/media/team-kaqa.webp" alt={locale === "ar" ? "فريق بيورمايندز" : "The PureMinds team"} loading="lazy" /></figure>
            <div className="people__body">
              <div className="values" data-stagger>
                {values.map((v) => (
                  <div className="value" key={v.id} style={{ ["--v" as any]: COLORS[v.color] }}>
                    <h3>{v.name}</h3>
                    <ul>{v.metrics.slice(0, 2).map(([n, l]) => <li key={l}><span>{l}</span><b>{n}</b></li>)}</ul>
                  </div>
                ))}
              </div>
              <div className="awards" data-stagger>
                {awards.filter((a) => a.verification === "profile").slice(0, 4).map((a) => <div className="award" key={a.id}><h3>{a.name}</h3><p>{a.detail}</p></div>)}
              </div>
              <p><CTA locale={locale} to="people" variant="ghost">{t.nav.people}</CTA></p>
            </div>
          </div>
        </div>
      </section>

      {/* 08 — Let's Create Impact */}
      <section className="close" data-scene="impact" aria-labelledby="close-title">
        <div className="wrap">
          <Eyebrow n="08">{c.tagline}</Eyebrow>
          <Split as="h2" text={t.home.closeTitle} className="close__title" />
          <p className="close__intro" data-reveal>{t.home.closeIntro}</p>
          <p data-reveal><CTA locale={locale}>{t.ui.start}</CTA></p>
          <nav className="close__grid" aria-label={locale === "ar" ? "طرق التواصل" : "Ways to engage"}>
            <Link className="close__item" href={href(locale, "start-a-project")}><span>01</span><strong>{t.ui.start}</strong></Link>
            <Link className="close__item" href={`${href(locale, "contact")}?topic=proposal`}><span>02</span><strong>{t.ui.proposal}</strong></Link>
            <Link className="close__item" href={`${href(locale, "contact")}?topic=meeting`}><span>03</span><strong>{t.ui.book}</strong></Link>
            <a className="close__item" href={`mailto:${c.contact.email}`}><span>04</span><strong>{t.ui.bd}</strong></a>
            <span className="close__item" aria-disabled="true"><span>05</span><strong>{t.ui.downloadProfile}<br /><small style={{ color: "var(--fg-3)", fontWeight: 400 }}>{t.ui.profilePending}</small></strong></span>
          </nav>
        </div>
      </section>
    </>
  );
}
