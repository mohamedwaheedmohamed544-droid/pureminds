import Link from "next/link";
import { dict, href, nav, type Locale } from "@/lib/i18n";
import { getCompany } from "@/lib/content";

export default function Footer({ locale }: { locale: Locale }) {
  const t = dict[locale];
  const c = getCompany(locale);
  return (
    <footer className="ftr">
      <div className="ftr__top wrap">
        <div className="ftr__brand">
          <img className="logo--onDark" src="/brand/pureminds-logo-white.png" alt="PureMinds" width={190} height={40} loading="lazy" /><img className="logo--onLight" aria-hidden="true" src="/brand/pureminds-logo-navy.png" alt="" width={190} height={40} loading="lazy" />
          <p>{c.tagline}</p>
        </div>
        <nav className="ftr__nav" aria-label={locale === "ar" ? "روابط التذييل" : "Footer"}>
          <ul>{nav.map((n) => <li key={n.key}><Link href={href(locale, n.path)}>{t.nav[n.key]}</Link></li>)}</ul>
        </nav>
        <div className="ftr__contact">
          <a href={`mailto:${c.contact.email}`} dir="ltr">{c.contact.email}</a>
          <a href={`tel:${c.contact.phone}`} dir="ltr">+966 11 485 6188</a>
          <Link className="btn btn--primary btn--sm" href={href(locale, "start-a-project")}>{t.nav.start}</Link>
        </div>
      </div>
      <div className="ftr__bottom wrap">
        <span>{t.ui.copy}</span>
        <ul>
          <li><Link href={href(locale, "legal/privacy")}>{t.nav.privacy}</Link></li>
          <li><Link href={href(locale, "legal/terms")}>{t.nav.terms}</Link></li>
          <li><Link href={href(locale, "legal/cookies")}>{t.nav.cookies}</Link></li>
        </ul>
      </div>
    </footer>
  );
}
