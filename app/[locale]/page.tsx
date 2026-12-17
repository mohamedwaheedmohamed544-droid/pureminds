import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { dict, href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getAssets, getAwards, getCapabilities, getCategories, getCompany, getEcosystem, getProjects, getValues } from "@/lib/content";
import { globeProps } from "@/lib/views";
import { Eyebrow, Note } from "@/components/ui/bits";
import GlobeExplorer from "@/components/home/GlobeExplorer";
import EcosystemModules from "@/components/home/EcosystemModules";
import SculptureFeed from "@/components/home/SculptureFeed";
import CinematicMedia from "@/components/media/CinematicMedia";
import ChapterRail from "@/components/ui/ChapterRail";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "");
}

const SCENES = ["hero", "connection", "events", "gallery", "ecosystem", "inside", "globe", "impact"];
/** Flagship projects for Proof of Impact (all from the company profile). */
const FEATURED = ["gosh7", "expo-2025-osaka", "cop29-saudi-pavilion", "world-defense-show-2024", "king-abdulaziz-quality-award", "digital-government-launches", "saudi-exim-global-partners-forum", "taif-airport-terminal"];
/** Real photographs shown on the sculpture's screen. */
const SCREEN = ["expo-2025-osaka", "gosh7", "cop29-saudi-pavilion", "world-defense-show-2024", "leap-2024", "king-abdulaziz-quality-award"];

/** Words of a headline as separate spans, for word-level (never letter-level) reveals in both scripts. */
function Words({ text }: { text: string }) {
  const w = text.split(" ");
  return <><span className="sr">{text}</span>{w.map((x, i) => <span key={i} aria-hidden="true"><span className="w"><span>{x}</span></span>{i < w.length - 1 ? " " : ""}</span>)}</>;
}

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = dict[locale]; const v = t.v4;
  const c = getCompany(locale);
  const caps = getCapabilities(locale);
  const eco = getEcosystem(locale);
  const assets = getAssets(locale);
  const values = getValues(locale);
  const awards = getAwards(locale);
  const projects = getProjects(locale);
  const cats = getCategories();
  const bySlug = (s: string) => projects.find((p) => p.slug === s);
  const stat = (id: string) => c.stats.find((s: any) => s.id === id)!;
  const catName = (id: string) => cats.find((x) => x.id === id)?.name[locale];
  const cap = (slug: string) => caps.find((x) => x.slug === slug)!;
  const sep = locale === "ar" ? "، " : ", ";
  const chapters = v.chapters.map((label, i) => ({ id: `chapter-${String(i + 1).padStart(2, "0")}`, n: String(i + 1).padStart(2, "0"), label, scene: SCENES[i] }));
  const featured = FEATURED.map(bySlug).filter(Boolean) as NonNullable<ReturnType<typeof bySlug>>[];
  const ev = cap("events"), cm = cap("campaigns"), pr = cap("production");
  const cop = bySlug("cop29-saudi-pavilion")!;
  const mediaLabels = { play: v.play, pause: v.pause, unmute: v.unmute, mute: v.mute };
  const word = "PUREMINDS".split("");
  const loc = (p: any) => (p.location && typeof p.location === "object" ? p.location[locale] : p.location) || null;
  const team = locale === "ar" ? "فريق بيورمايندز" : "The PureMinds team";

  return (
    <>
      <ChapterRail chapters={chapters} label={t.v3.rail} />
      <SculptureFeed items={SCREEN.map(bySlug).filter(Boolean).map((p) => ({ src: p!.cover, title: p!.title }))} />

      {/* 01 — The Creative Nucleus: the sculpture is the hero; the copy says what PureMinds does */}
      <section id="chapter-01" className="hero4" data-scene="hero" aria-labelledby="hero-title" tabIndex={-1}>
        <nav className="hero4__spots" aria-label={v.worldsTitle}>
          {(["events", "campaigns", "production"] as const).map((k) => (
            <a key={k} className="spot" data-hotspot={k} data-visible="0" href={`#world-${k}`}><span className="spot__dot" aria-hidden="true" /><span className="spot__label">{v.hotspots[k]}</span></a>
          ))}
        </nav>
        <div className="wrap hero4__copy">
          <h1 id="hero-title" className="hero4__word" aria-label="PureMinds">
            {word.map((ch, i) => <span key={i} style={{ ["--i" as any]: i }} aria-hidden="true">{ch}</span>)}
          </h1>
          <p className="hero4__statement" lang="en" dir="ltr">{c.statementLatin}</p>
          <p className="hero4__pos">{v.heroPositioning}</p>
          <div className="hero4__ctas">
            <a className="btn btn--primary" href="#chapter-02"><span>{v.exploreWorld}</span></a>
            <Link className="btn btn--ghost" href={href(locale, "start-a-project")}><span>{v.startProject}</span></Link>
          </div>
        </div>
      </section>

      {/* 02 — The Power of One */}
      <section id="chapter-02" className="one" data-scene="connection" aria-labelledby="one-title" tabIndex={-1}>
        <div className="wrap one__grid">
          <div className="one__text">
            <Eyebrow n="02">{v.chapters[1]}</Eyebrow>
            <h2 id="one-title" className="one__title" data-split><Words text={v.oneTitle} /></h2>
            <p className="one__lede" data-reveal>{v.oneLede}</p>
            <ol className="chain4" aria-label={c.system.title}>{c.chain.map((s: string, i: number) => <li key={s} style={{ ["--i" as any]: i }}><span className="num">{String(i + 1).padStart(2, "0")}</span>{s}</li>)}</ol>
          </div>
          <figure className="one__people" data-clip><img src="/media/team-grid.webp" alt={team} loading="lazy" /></figure>
        </div>
        <div className="wrap figs4" role="group" aria-label={locale === "ar" ? "أرقام من الملف التعريفي" : "Figures from the company profile"}>
          {["employees", "saudi", "sales", "ops"].map((id) => (
            <p className="figs4__item" key={id} data-reveal><span className="figs4__v">{stat(id).value}</span><span className="figs4__l">{c.statLabels[id]}</span></p>
          ))}
        </div>
      </section>

      {/* 03 — Three Worlds, One Vision: three distinct art directions, not one effect recoloured */}
      <div id="chapter-03" className="worlds4" tabIndex={-1}>
        <div className="wrap worlds4__head"><Eyebrow n="03">{v.chapters[2]}</Eyebrow><h2 className="worlds4__title" data-split><Words text={v.worldsTitle} /></h2></div>

        {/* World 01 — architecture: a line drawing of a hall becomes the real pavilion */}
        <section id="world-events" className="w4 w4--events" data-scene="events" aria-labelledby="w-events-t" tabIndex={-1}>
          <div className="wrap w4__grid">
            <div className="w4__text">
              <p className="w4__kicker">{ev.name}</p>
              <h3 id="w-events-t" className="w4__title" data-split><Words text={v.worldHeadlines.events} /></h3>
              <ul className="w4__list">{ev.services.slice(0, 4).map((s) => <li key={s}>{s.split(":")[0]}</li>)}</ul>
              <Link className="link" href={href(locale, "capabilities/events")}>{v.worldCta}<span className="sr"> — {ev.name}</span></Link>
            </div>
            <figure className="w4e" data-concept>
              <img className="w4e__photo" src={cop.cover} alt={cop.title} loading="lazy" />
              <svg className="w4e__plan" viewBox="0 0 800 500" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
                <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                  <path data-draw d="M40 440 L400 330 L760 440" /><path data-draw d="M40 440 L40 120 L400 40 L760 120 L760 440" />
                  <path data-draw d="M400 40 L400 330" /><path data-draw d="M150 408 L150 150 M650 408 L650 150" />
                  <path data-draw d="M260 300 L540 300 L540 150 L260 150 Z" /><path data-draw d="M260 225 L540 225 M400 150 L400 300" />
                  <path data-draw d="M110 470 Q400 380 690 470 M170 490 Q400 410 630 490" />
                  <path data-draw d="M40 120 Q400 -10 760 120" />
                </g>
              </svg>
              <figcaption className="w4e__cap"><span className="w4e__c1">{v.conceptLabel}</span><span className="w4e__c2">{v.realLabel}: {cop.title}</span></figcaption>
            </figure>
          </div>
        </section>

        {/* World 02 — editorial: one message unfolds into the formats it lives in */}
        <section id="world-campaigns" className="w4 w4--campaigns" data-scene="campaigns" aria-labelledby="w-campaigns-t" tabIndex={-1}>
          <div className="wrap w4__grid">
            <div className="w4__text">
              <p className="w4__kicker">{cm.name}</p>
              <h3 id="w-campaigns-t" className="w4__title" data-split><Words text={v.worldHeadlines.campaigns} /></h3>
              <ul className="w4__list">{cm.services.slice(0, 4).map((s) => <li key={s}>{s.split(":")[0]}</li>)}</ul>
              <p className="note">{v.commsNote}</p>
              <Link className="link" href={href(locale, "capabilities/campaigns")}>{v.worldCta}<span className="sr"> — {cm.name}</span></Link>
            </div>
            <div className="w4c" data-fan aria-hidden="true">
              <span className="w4c__word">{v.messageWord}</span>
              {cm.services.slice(0, 4).map((s, i) => <span key={s} className={`w4c__fmt w4c__fmt--${i}`} style={{ ["--i" as any]: i }}><span>{s.split(":")[0]}</span></span>)}
            </div>
          </div>
        </section>

        {/* World 03 — cinema: a lens iris opens onto the PureMinds studio */}
        <section id="world-production" className="w4 w4--production" data-scene="production" aria-labelledby="w-production-t" tabIndex={-1}>
          <div className="wrap w4__grid">
            <div className="w4__text">
              <p className="w4__kicker">{pr.name}</p>
              <h3 id="w-production-t" className="w4__title" data-split><Words text={v.worldHeadlines.production} /></h3>
              <ul className="w4__list">{pr.services.slice(0, 4).map((s) => <li key={s}>{s.split(":")[0]}</li>)}</ul>
              <Link className="link" href={href(locale, "capabilities/production")}>{v.worldCta}<span className="sr"> — {pr.name}</span></Link>
            </div>
            <div className="w4p">
              <figure className="w4p__lens" data-iris>
                <img src="/media/studio-stage.webp" alt={assets.studio.name} loading="lazy" />
                <svg className="w4p__iris" viewBox="-100 -100 200 200" aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} className="w4p__blade" d="M0 0 L120 -30 L120 120 L-20 120 Z" transform={`rotate(${k * 60})`} />)}
                </svg>
                <span className="w4p__tc" aria-hidden="true" dir="ltr">00:00:24:12</span>
              </figure>
              <ul className="w4p__strip">
                {[{ s: "/media/studio-stage.webp", c: assets.studio.name }, { s: "/media/pure-daily.webp", c: "PURE DAILY" }, { s: "/media/pure-post.webp", c: "PURE POST" }].map((m) => (
                  <li key={m.s}><img src={m.s} alt="" loading="lazy" /><span>{m.c}</span></li>
                ))}
              </ul>
              <div className="w4p__wave" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <i key={i} style={{ ["--i" as any]: i }} />)}</div>
            </div>
          </div>
        </section>
      </div>

      {/* 04 — Proof of Impact: the work is the hero, full-bleed, minimal text */}
      <section id="chapter-04" className="proof" data-scene="gallery" aria-labelledby="proof-title" tabIndex={-1}>
        <div className="wrap proof__head">
          <Eyebrow n="04">{v.chapters[3]}</Eyebrow>
          <h2 id="proof-title" className="proof__title" data-split><Words text={v.proofTitle} /></h2>
          <p className="proof__lede">{v.proofLede}</p>
        </div>
        {featured.map((p, i) => (
          <article key={p.slug} className="proof__panel" aria-labelledby={`pp-${p.slug}`}>
            <CinematicMedia className="proof__media" src={p.cover} alt={p.title} video={(p as any).video ?? null} labels={mediaLabels} />
            <div className="proof__shade" aria-hidden="true" />
            <div className="wrap proof__body">
              <p className="proof__n num" aria-hidden="true">{String(i + 1).padStart(2, "0")}<span>/{String(featured.length).padStart(2, "0")}</span></p>
              <h3 id={`pp-${p.slug}`} className="proof__name">{p.title}</h3>
              <p className="proof__meta">{[catName(p.category), loc(p), p.year].filter(Boolean).join(sep)}</p>
              <Link className="btn btn--light" href={href(locale, `work/${p.slug}`)}><span>{v.viewCase}</span><span className="sr"> — {p.title}</span></Link>
            </div>
          </article>
        ))}
        <div className="wrap proof__index">
          <h3 className="proof__idx-t">{v.projectIndex}</h3>
          <ol>{featured.map((p) => <li key={p.slug}><Link href={href(locale, `work/${p.slug}`)}>{p.title}</Link><span className="num">{p.year}</span></li>)}</ol>
          <Link className="btn btn--primary" href={href(locale, "work")}><span>{v.allWork}</span></Link>
          <Note locale={locale} />
        </div>
      </section>

      {/* 05 — One Connected Ecosystem */}
      <section id="chapter-05" className="chapter eco4s" data-scene="ecosystem" aria-labelledby="eco-title" tabIndex={-1}>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="05">{v.chapters[4]}</Eyebrow><h2 id="eco-title" className="chapter__title" data-split><Words text={v.ecoTitle} /></h2></div>
            <p className="lead" data-reveal>{v.ecoLede}</p>
          </div>
          <EcosystemModules locale={locale} items={eco as any} capNames={Object.fromEntries(caps.map((x) => [x.slug, x.name]))} labels={{ serves: v.ecoServes, more: t.ui.learnMore, core: "PureMinds", logoPending: v.logoPending }} />
        </div>
      </section>

      {/* 06 — Inside PureMinds */}
      <section id="chapter-06" className="chapter inside4" data-scene="inside" aria-labelledby="inside-title" tabIndex={-1}>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="06">{v.chapters[5]}</Eyebrow><h2 id="inside-title" className="chapter__title" data-split><Words text={v.insideTitle} /></h2></div>
            <p className="lead" data-reveal>{v.insideLede}</p>
          </div>
        </div>
        <figure className="inside4__hero">
          <CinematicMedia src="/media/studio-stage.webp" alt={assets.studio.name} labels={mediaLabels} />
          <figcaption className="wrap inside4__cap"><span className="num">300 m²</span><strong>{assets.studio.name}</strong><span>{assets.studio.desc}</span></figcaption>
        </figure>
        <div className="wrap inside4__units">
          <ul>{assets.units.map((u) => <li key={u.id}><h3>{u.name}</h3><p>{u.desc}</p></li>)}</ul>
          <p className="note">{t.ui.conceptual}</p>
        </div>
      </section>

      {/* 07 — Beyond Borders */}
      <section id="chapter-07" className="chapter beyond" data-scene="globe" aria-labelledby="beyond-title" tabIndex={-1}>
        <div className="wrap">
          <div className="chapter__head">
            <div><Eyebrow n="07">{v.chapters[6]}</Eyebrow><h2 id="beyond-title" className="chapter__title" data-split><Words text={v.beyondTitle} /></h2></div>
            <p className="lead" data-reveal>{v.beyondLede}</p>
          </div>
          <GlobeExplorer {...globeProps(locale)} />
          <p className="note">{locale === "ar" ? "تشير المواقع إلى أماكن تنفيذ المشاريع والمشاركات، ولا تعني وجود مكاتب دائمة." : "Locations show where projects and participations took place — not permanent offices."}</p>
          <div className="beyond__people">
            <figure data-clip><img src="/media/team-kaqa.webp" alt={team} loading="lazy" /></figure>
            <div>
              <p className="beyond__quote">{t.home.peopleIntro}</p>
              <ul className="beyond__values">{values.map((x) => <li key={x.id}><strong>{x.name}</strong>{x.metrics[0] && <span><b className="num">{x.metrics[0][0]}</b> {x.metrics[0][1]}</span>}</li>)}</ul>
            </div>
          </div>
          <h3 className="beyond__awards-t">{v.awardsTitle}</h3>
          <ul className="beyond__awards">{awards.filter((a) => a.verification === "profile").slice(0, 6).map((a) => <li key={a.id}><strong>{a.name}</strong><span>{a.detail}</span></li>)}</ul>
        </div>
      </section>

      {/* 08 — Create What's Next: the sculpture returns */}
      <section id="chapter-08" className="close4" data-scene="impact" aria-labelledby="close-title" tabIndex={-1}>
        <div className="wrap close4__inner">
          <Eyebrow n="08">{c.tagline}</Eyebrow>
          <h2 id="close-title" className="close4__title" data-split><Words text={v.closeTitle} /></h2>
          <p className="close4__lede">{v.closeLede}</p>
          <nav className="close4__nav" aria-label={locale === "ar" ? "طرق التواصل" : "Ways to engage"}>
            <Link className="btn btn--primary" href={href(locale, "start-a-project")}><span>{v.startProject}</span></Link>
            <Link className="close4__link" href={href(locale, "capabilities")}>{v.exploreCaps}</Link>
            <Link className="close4__link" href={`${href(locale, "contact")}?topic=proposal`}>{v.requestProposal}</Link>
            <Link className="close4__link" href={`${href(locale, "contact")}?topic=meeting`}>{v.contactBD}</Link>
            <span className="close4__link" aria-disabled="true">{v.downloadProfile} <small>({v.profilePending})</small></span>
          </nav>
        </div>
      </section>

      <Link className="mcta" href={href(locale, "start-a-project")}>{v.mobileCta}</Link>
    </>
  );
}
