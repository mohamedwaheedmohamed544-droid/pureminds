"use client";
import { DEFAULTS } from "@/lib/experience";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { prefsStore } from "@/lib/prefs";
import { store } from "@/lib/store";
import { other, type Locale } from "@/lib/i18n";
import type { IntensityPref, ThemePref } from "@/lib/experience";

const T = {
  ar: { open: "إعدادات التجربة", title: "التجربة", appearance: "المظهر", themes: { signature: "التوقيع الغامر", light: "استوديو فاتح", editorial: "تحريري داكن", system: "حسب الجهاز" }, intensity: "شدة التجربة",
    intens: { auto: "تلقائي", full: "كاملة", balanced: "متوازنة", essential: "أساسية" }, intensHelp: { auto: "يُختار وفق قدرات جهازك", full: "كل المؤثرات ثلاثية الأبعاد", balanced: "مؤثرات أخف وأداء أعلى", essential: "بدون ثلاثي الأبعاد وحركة أقل" },
    sound: "الصوت", soundOn: "تشغيل", soundOff: "إيقاف", master: "المستوى العام", music: "الموسيقى", ambient: "الأجواء", fx: "أصوات التفاعل", video: "صوت الفيديو", resetAudio: "إعادة ضبط الصوت",
    lang: "English", replay: "إعادة المقدمة", full: "ملء الشاشة", reset: "إعادة كل الإعدادات", close: "إغلاق", chapters: "الفصول" },
  en: { open: "Experience settings", title: "Experience", appearance: "Appearance", themes: { signature: "Signature Immersive", light: "Light Studio", editorial: "Dark Editorial", system: "System" }, intensity: "Experience intensity",
    intens: { auto: "Auto", full: "Full", balanced: "Balanced", essential: "Essential" }, intensHelp: { auto: "Chosen for your device", full: "All 3D effects", balanced: "Lighter effects, faster", essential: "No 3D, minimal motion" },
    sound: "Sound", soundOn: "On", soundOff: "Off", master: "Master", music: "Music", ambient: "Ambience", fx: "Interaction sounds", video: "Video sound", resetAudio: "Reset audio",
    lang: "العربية", replay: "Replay intro", full: "Fullscreen", reset: "Reset all preferences", close: "Close", chapters: "Chapters" },
};
const THEMES: ThemePref[] = ["signature", "light", "editorial", "system"];
const INTENS: IntensityPref[] = ["auto", "full", "balanced", "essential"];

export default function ControlCenter({ locale }: { locale: Locale }) {
  const t = T[locale];
  const p = useSyncExternalStore(prefsStore.subscribe, prefsStore.get, () => DEFAULTS);
  const resolvedIntensity = useSyncExternalStore(store.subscribe, () => store.get().intensity, () => "full" as const);
  const [open, setOpen] = useState(false);
  const [canFull, setCanFull] = useState(false);
  useEffect(() => { setCanFull(!!document.fullscreenEnabled); }, []);
  const panel = useRef<HTMLDivElement>(null); const btn = useRef<HTMLButtonElement>(null);
  const pathname = usePathname() || `/${locale}/`;
  const alt = pathname.replace(/\/(ar|en)(?=\/|$)/, `/${other(locale)}`);
  useEffect(() => { prefsStore.init(); }, []);
  useEffect(() => {
    if (!open) return; panel.current?.querySelector<HTMLElement>("input,button")?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    const click = (e: MouseEvent) => { if (!panel.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("keydown", key); addEventListener("mousedown", click);
    return () => { removeEventListener("keydown", key); removeEventListener("mousedown", click); };
  }, [open]);

  const slider = (k: "master" | "music" | "ambient" | "fx" | "video") => (
    <label className="cc__slider"><span>{t[k]}</span>
      <input type="range" min={0} max={1} step={0.05} value={p.audio[k]} onChange={(e) => prefsStore.setMix({ [k]: +e.target.value })} aria-valuetext={`${Math.round(p.audio[k] * 100)}%`} />
      <span className="num">{Math.round(p.audio[k] * 100)}</span></label>
  );

  return (
    <div className="cc">
      <button ref={btn} className="cc__btn" aria-expanded={open} aria-controls="cc-panel" onClick={() => setOpen(!open)} aria-label={t.open}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="currentColor" /><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" /></svg>
        <span className="cc__btn-label">{t.title}</span>
        {p.audio.enabled && <i className="cc__live" aria-hidden="true" />}
      </button>
      <div id="cc-panel" ref={panel} className={`cc__panel ${open ? "is-open" : ""}`} role="dialog" aria-label={t.title} hidden={!open} data-lenis-prevent>
        <fieldset className="cc__group"><legend>{t.appearance}</legend>
          <div className="cc__themes">
            {THEMES.map((th) => (
              <label key={th} className={`cc__theme cc__theme--${th}`}>
                <input type="radio" name="pm-theme" checked={p.theme === th} onChange={(e) => { const r = (e.target as HTMLElement).getBoundingClientRect(); prefsStore.setTheme(th, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }} />
                <span className="cc__swatch" aria-hidden="true" /><span>{t.themes[th]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="cc__group"><legend>{t.intensity}</legend>
          <div className="cc__seg">
            {INTENS.map((i) => <label key={i}><input type="radio" name="pm-int" checked={p.intensity === i} onChange={() => prefsStore.setIntensity(i)} /><span>{t.intens[i]}</span></label>)}
          </div>
          <p className="cc__help">{t.intensHelp[p.intensity]}{p.intensity === "auto" ? ` — ${t.intens[resolvedIntensity]}` : ""}</p>
        </fieldset>
        <fieldset className="cc__group"><legend>{t.sound}</legend>
          <div className="cc__seg">
            <label><input type="radio" name="pm-snd" checked={!p.audio.enabled} onChange={() => prefsStore.setSound(false)} /><span>{t.soundOff}</span></label>
            <label><input type="radio" name="pm-snd" checked={p.audio.enabled} onChange={() => prefsStore.setSound(true, true)} /><span>{t.soundOn}</span></label>
          </div>
          {p.audio.enabled && <div className="cc__mix">{slider("master")}{slider("music")}{slider("ambient")}{slider("fx")}{slider("video")}<button className="cc__link" onClick={() => prefsStore.resetAudio()}>{t.resetAudio}</button></div>}
        </fieldset>
        <div className="cc__row">
          <Link className="chip" href={alt} hrefLang={other(locale)} lang={other(locale)}>{t.lang}</Link>
          <button className="chip" onClick={() => { setOpen(false); try { sessionStorage.removeItem("pm-intro"); } catch {} dispatchEvent(new Event("pm:replay-intro")); }} disabled={resolvedIntensity === "essential"}>{t.replay}</button>
          {canFull && <button className="chip" onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})}>{t.full}</button>}
          <button className="chip" onClick={() => prefsStore.resetAll()}>{t.reset}</button>
        </div>
      </div>
    </div>
  );
}
