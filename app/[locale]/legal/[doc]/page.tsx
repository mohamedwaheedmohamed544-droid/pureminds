import { notFound } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { locales } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import legal from "@/content/legal.json";
import { PageHero } from "@/components/ui/bits";
import Review from "@/components/ui/Review";

type Doc = "privacy" | "terms" | "cookies";
const DOCS: Doc[] = ["privacy", "terms", "cookies"];
export const dynamicParams = false;
export function generateStaticParams() { return locales.flatMap((locale) => DOCS.map((doc) => ({ locale, doc }))); }
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; doc: Doc }> }) {
  const { locale, doc } = await params; return meta(locale, `legal/${doc}`, (legal.docs as any)[doc][locale].title);
}
export default async function Legal({ params }: { params: Promise<{ locale: Locale; doc: Doc }> }) {
  const { locale, doc } = await params; const d = (legal.docs as any)[doc]?.[locale]; if (!d) notFound();
  return (<>
    <PageHero scene="ambient" eyebrow={locale === "ar" ? "قانوني" : "Legal"} title={d.title} />
    <section className="section" data-scene="ambient" style={{ paddingTop: 0 }}><div className="wrap">
      <Review><b>{legal.status}</b></Review>
      <div className="prose">{d.sections.map(([h, p]: [string, string]) => <div key={h}><h2>{h}</h2><p>{p}</p></div>)}</div>
    </div></section>
  </>);
}
