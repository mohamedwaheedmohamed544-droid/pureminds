import { mediaDims } from "@/lib/dims";
import type { Locale } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getAssets } from "@/lib/content";
import { CTA, Eyebrow, Note, PageHero } from "@/components/ui/bits";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "inside", dict[locale].nav.inside, dict[locale].home.insideIntro, "/media/studio-stage.webp");
}
export default async function Inside({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale]; const a = getAssets(locale);
  const daily = a.units.find((u) => u.id === "pure-daily")!; const post = a.units.find((u) => u.id === "pure-post")!;
  return (
    <>
      <PageHero scene="inside" eyebrow={locale === "ar" ? "الأصول التشغيلية" : "Operational assets"} title={t.home.insideTitle} intro={t.home.insideIntro} />
      <section className="section" data-scene="inside">
        <div className="wrap inside">
          <figure className="inside__hero" style={{ margin: 0 }} data-reveal>
            <img {...mediaDims("/media/studio-stage.webp")} src="/media/studio-stage.webp" alt={a.studio.name} />
            <figcaption className="inside__cap"><span className="big num">300 m²</span><p style={{ fontWeight: 700, fontSize: "var(--t-xl)" }}>{a.studio.name}</p><p style={{ color: "var(--fg-2)" }}>{a.studio.area}</p></figcaption>
          </figure>
          <div className="inside__side">
            <p className="lead" style={{ maxWidth: "none" }}>{a.studio.desc}</p>
            <ul className="world__list" style={{ ["--w-color" as any]: "var(--c-teal)" }}>{a.studio.specs.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>
        <p className="wrap note">{t.ui.conceptual.split("—")[0] && (locale === "ar" ? "الخلفية ثلاثية الأبعاد تصوّر رقمي مفاهيمي للاستوديو وليست تمثيلًا دقيقًا له. الصور الفوتوغرافية من الملف التعريفي." : "The 3D backdrop is a conceptual visualisation of the studio, not an accurate model. Photographs are from the company profile.")}</p>
      </section>
      <section className="section" data-scene="production">
        <div className="wrap two">
          <figure className="media-tile" style={{ margin: 0 }} data-reveal><img {...mediaDims("/media/pure-daily.webp")} src="/media/pure-daily.webp" alt="PURE DAILY" loading="lazy" /><figcaption>PURE DAILY</figcaption></figure>
          <div data-reveal><Eyebrow>PURE DAILY</Eyebrow><p className="lead" style={{ maxWidth: "none" }}>{daily.desc}</p><ul className="world__list" style={{ ["--w-color" as any]: "var(--c-teal)" }}>{daily.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
        </div>
        <div className="wrap two" style={{ marginTop: 80 }}>
          <div data-reveal><Eyebrow>PURE POST</Eyebrow><p className="lead" style={{ maxWidth: "none" }}>{post.desc}</p></div>
          <figure className="media-tile" style={{ margin: 0 }} data-reveal><img {...mediaDims("/media/pure-post.webp")} src="/media/pure-post.webp" alt="PURE POST" loading="lazy" /><figcaption>PURE POST</figcaption></figure>
        </div>
        <div className="wrap"><ul className="units" data-stagger>{a.units.slice(2).map((u) => <li className="unit" key={u.id}><h3>{u.name}</h3><p>{u.desc}</p></li>)}</ul>
          <Note locale={locale} />
          <p style={{ marginTop: 40 }}><CTA locale={locale}>{t.ui.start}</CTA></p></div>
      </section>
    </>
  );
}
