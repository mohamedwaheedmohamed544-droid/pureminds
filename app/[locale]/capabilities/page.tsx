import { mediaDims } from "@/lib/dims";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { dict, href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getCapabilities, projectHero } from "@/lib/content";
import { Arrow, PageHero } from "@/components/ui/bits";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "capabilities", dict[locale].nav.capabilities, dict[locale].home.worldsIntro);
}
const COLORS: Record<string, string> = { cyan: "var(--c-cyan-hi)", amber: "var(--c-amber)", teal: "var(--c-teal)" };
export default async function Caps({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale];
  return (
    <>
      <PageHero scene="hero" eyebrow={t.nav.capabilities} title={t.home.worldsTitle} intro={t.home.worldsIntro} {...projectHero("gosh7", locale)} />
      <div className="wrap worlds" style={{ marginBottom: 120 }}>
        {getCapabilities(locale).map((c) => (
          <article key={c.slug} className="world" data-scene={c.scene} style={{ ["--w-color" as any]: COLORS[c.color] }}>
            <span className="world__n">{c.world}</span>
            <div data-reveal>
              <h2 className="world__title">{c.name}</h2><p className="world__kicker">{c.kicker}</p>
              <p style={{ color: "var(--fg-2)", marginTop: 16 }}>{c.intro}</p>
              <Link className="link" href={href(locale, `capabilities/${c.slug}`)}>{t.ui.learnMore}<span className="sr"> — {c.name}</span><Arrow /></Link>
            </div>
            <figure className="world__media" style={{ margin: 0 }} data-reveal><img {...mediaDims(c.cover)} src={c.cover} alt="" loading="lazy" /></figure>
          </article>
        ))}
      </div>
    </>
  );
}
