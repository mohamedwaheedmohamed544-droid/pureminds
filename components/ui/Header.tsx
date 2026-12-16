"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { dict, href, nav, other, type Locale } from "@/lib/i18n";
import { store } from "@/lib/store";
import { setSound, soundPreference } from "@/lib/audio";

export default function Header({ locale }: { locale: Locale }) {
  const t = dict[locale];
  const pathname = usePathname() || `/${locale}/`;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const sound = useSyncExternalStore(store.subscribe, () => store.get().sound, () => false);
  const [pendingSound, setPendingSound] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const altPath = pathname.replace(/\/(ar|en)(?=\/|$)/, `/${other(locale)}`);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 40);
    on(); addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on);
  }, []);
  // Restore a stored sound preference on the first user gesture (autoplay policy)
  useEffect(() => {
    if (!soundPreference()) return;
    setPendingSound(true);
    const go = () => { setSound(true); setPendingSound(false); };
    addEventListener("pointerdown", go, { once: true }); addEventListener("keydown", go, { once: true });
    return () => { removeEventListener("pointerdown", go); removeEventListener("keydown", go); };
  }, []);
  // Menu: lock scroll, trap focus, close on Escape
  useEffect(() => {
    const lenis = (window as any).__lenis;
    if (!open) { document.body.style.overflow = ""; lenis?.start(); return; }
    document.body.style.overflow = "hidden"; lenis?.stop();
    const el = menuRef.current; el?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); }
      if (e.key === "Tab" && el) {
        const f = Array.from(el.querySelectorAll<HTMLElement>("a,button")); const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    addEventListener("keydown", onKey); return () => removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (p: string) => pathname.startsWith(href(locale, p));
  const primary = ["work", "capabilities", "ecosystem", "about"] as const;

  return (
    <>
      <a href="#main" className="skip">{t.ui.skip}</a>
      <header className={`hdr ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
        <Link href={href(locale)} className="hdr__logo" aria-label={`PureMinds — ${t.nav.home}`}>
          <img src="/brand/pureminds-logo-white.png" alt="" width={150} height={32} />
        </Link>
        <nav className="hdr__nav" aria-label={locale === "ar" ? "التنقل الرئيسي" : "Primary"}>
          {primary.map((k) => (
            <Link key={k} href={href(locale, k)} aria-current={isActive(k) ? "page" : undefined}>{t.nav[k]}</Link>
          ))}
        </nav>
        <div className="hdr__actions">
          <button className={`iconbtn sound ${sound ? "is-on" : ""}`} onClick={() => setSound(!sound)} aria-pressed={sound} aria-label={sound ? t.ui.soundOff : t.ui.soundOn} title={pendingSound ? t.ui.soundOn : undefined}>
            <span className="sound__bars" aria-hidden><i /><i /><i /><i /></span>
            <span className="sound__label">{t.ui.sound}</span>
          </button>
          <Link className="hdr__lang" href={altPath} hrefLang={other(locale)} lang={other(locale)} title={t.ui.langLabel}
            onClick={() => { try { localStorage.setItem("pm-locale", other(locale)); } catch {} }}>{t.ui.lang}</Link>
          <Link className="btn btn--sm btn--primary hdr__cta" href={href(locale, "start-a-project")}>{t.nav.start}</Link>
          <button ref={btnRef} className="iconbtn menu-btn" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
            <span className="menu-btn__lines" aria-hidden><i /><i /></span>
            <span className="menu-btn__label">{open ? t.nav.close : t.nav.menu}</span>
          </button>
        </div>
      </header>
      <div id="site-menu" ref={menuRef} className={`menu ${open ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-label={t.nav.menu} hidden={!open}>
        <nav className="menu__grid">
          <ol className="menu__list">
            <li><Link href={href(locale)}><span className="menu__n">00</span>{t.nav.home}</Link></li>
            {nav.map((n, i) => (
              <li key={n.key}><Link href={href(locale, n.path)} aria-current={isActive(n.path) ? "page" : undefined}><span className="menu__n">{String(i + 1).padStart(2, "0")}</span>{t.nav[n.key]}</Link></li>
            ))}
          </ol>
          <div className="menu__side">
            <Link className="btn btn--primary" href={href(locale, "start-a-project")}>{t.nav.start}</Link>
            <p className="menu__tag">{locale === "ar" ? "من الفكرة إلى الأثر.. مالنا حدود" : "From idea to impact — no limits."}</p>
            <ul className="menu__legal">
              <li><Link href={href(locale, "legal/privacy")}>{t.nav.privacy}</Link></li>
              <li><Link href={href(locale, "legal/terms")}>{t.nav.terms}</Link></li>
              <li><Link href={href(locale, "legal/cookies")}>{t.nav.cookies}</Link></li>
            </ul>
          </div>
        </nav>
      </div>
    </>
  );
}
