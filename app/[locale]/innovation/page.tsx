import type { Locale } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { getAssets } from "@/lib/content";
import { CTA, Eyebrow, PageHero, Split } from "@/components/ui/bits";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; return meta(locale, "innovation", dict[locale].nav.innovation);
}
export default async function Innovation({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; const t = dict[locale]; const a = getAssets(locale);
  const ai = a.units.find((u) => u.id === "pure-ai-lab")!; const fx = a.units.find((u) => u.id === "pure-fx")!;
  const ar = locale === "ar";
  return (
    <>
      <PageHero scene="campaigns" eyebrow={t.nav.innovation} title={ar ? "لا نستخدم الذكاء الاصطناعي… بل نتحالف معه لنسبق المستقبل" : "We don't just use AI — we ally with it to get ahead of the future"}
        intro={ar ? "إبداع حالم… يفكر، يتعلم، يتطور، يتجاوز التحديات والمألوف." : "Dreaming creativity — that thinks, learns, evolves, and moves past challenges and the ordinary."} />
      <section className="section" data-scene="production">
        <div className="wrap two">
          <div><Eyebrow>pure AI Lab</Eyebrow><Split text={ai.desc} className="chapter__title" /></div>
          <div data-reveal className="prose">
            <p>{ar ? "يجمع مختبر pure AI Lab بين فرق الإنتاج والإبداع لاستكشاف أدوات الذكاء الاصطناعي في تطوير المفاهيم والمحتوى والتجارب التفاعلية، ضمن منظومة الإنتاج المتكاملة في بيورمايندز." : "pure AI Lab brings production and creative teams together to explore AI tools for concept development, content and interactive experiences — inside PureMinds' integrated production ecosystem."}</p>
            <p>{ar ? "تُضاف تفاصيل الأدوات والمشاريع المنفذة بعد اعتمادها من بيورمايندز." : "Specific tools and delivered projects will be added once approved by PureMinds."}</p>
          </div>
        </div>
      </section>
      <section className="section" data-scene="campaigns">
        <div className="wrap">
          <ul className="units" data-stagger>
            {[fx, a.units.find((u) => u.id === "pure-color-stage")!, a.units.find((u) => u.id === "pure-score")!, a.units.find((u) => u.id === "pure-sound")!].map((u) => <li className="unit" key={u.id}><h3>{u.name}</h3><p>{u.desc}</p></li>)}
            <li className="unit"><h3>{ar ? "الحلول التفاعلية" : "Interactive solutions"}</h3><p>{ar ? "تصميم حلول بصرية ورقمية وتفاعلية تربط المحتوى بالتقنية." : "Visual, digital and interactive solutions that connect content with technology."}</p></li>
          </ul>
          <p className="note">{ar ? "هذا الموقع نفسه — بعالمه ثلاثي الأبعاد وصوته المولّد آنيًا — مثال على الإنتاج الإبداعي التقني." : "This website — with its real-time 3D world and generative sound — is itself an example of creative-technology production."}</p>
          <p style={{ marginTop: 40 }}><CTA locale={locale}>{t.ui.start}</CTA></p>
        </div>
      </section>
    </>
  );
}
