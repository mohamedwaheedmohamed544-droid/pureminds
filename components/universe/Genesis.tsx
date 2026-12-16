"use client";
import { useEffect, useRef, useState } from "react";
import { store } from "@/lib/store";
import { prefsStore } from "@/lib/prefs";
import type { Locale } from "@/lib/i18n";

/**
 * Chapter 00 — The Genesis. Visible only when <html class="intro"> was set before paint (first visit this session,
 * not Essential intensity). Progress is real: each step completes only when its task does. No artificial delay.
 */
const T = {
  ar: { steps: ["الخطوط", "المشهد ثلاثي الأبعاد", "المحتوى"], skip: "تخطي المقدمة", sound: "الدخول مع الصوت", soundOn: "الصوت مفعّل", entering: "الدخول إلى عالم بيورمايندز", ready: "جاهز" },
  en: { steps: ["Typefaces", "3D scene", "Content"], skip: "Skip intro", sound: "Enter with sound", soundOn: "Sound on", entering: "Entering the PureMinds Universe", ready: "Ready" },
};

export default function Genesis({ locale }: { locale: Locale }) {
  const t = T[locale];
  const [active, setActive] = useState(false);
  const [done, setDone] = useState([false, false, false]);
  const [leaving, setLeaving] = useState(false);
  const [withSound, setWithSound] = useState(false);
  const finished = useRef(false);
  const live = useRef<HTMLParagraphElement>(null);

  const finish = () => {
    if (finished.current) return; finished.current = true;
    try { sessionStorage.setItem("pm-intro", "1"); } catch {}
    setLeaving(true);
    store.set({ introActive: false }); // releases chapter tracking → nucleus unfolds from genesis into the hero
    if (store.get().sound) prefsStore.motif(false);
    window.setTimeout(() => { document.documentElement.classList.remove("intro"); setActive(false); setLeaving(false); }, 1100);
  };

  const start = () => {
    finished.current = false; setDone([false, false, false]); setLeaving(false); setActive(true);
    document.documentElement.classList.add("intro"); window.scrollTo(0, 0);
    store.set({ introActive: true, scene: "genesis", sceneProgress: 0 });
    const mark = (i: number) => setDone((d) => { const n = [...d]; n[i] = true; return n; });
    (document as any).fonts?.ready.then(() => mark(0)) ?? mark(0);
    const sceneCheck = () => { const s = store.get(); if (s.sceneReady || s.webgl === "off" || s.intensity === "essential") { mark(1); return true; } return false; };
    if (!sceneCheck()) { const un = store.subscribe(() => { if (sceneCheck()) un(); }); }
    if (document.readyState === "complete") mark(2); else addEventListener("load", () => mark(2), { once: true });
    window.setTimeout(finish, 7000); // recovery: never hold the visitor longer than this
  };

  useEffect(() => {
    if (document.documentElement.classList.contains("intro")) start();
    const replay = () => start();
    addEventListener("pm:replay-intro", replay);
    return () => removeEventListener("pm:replay-intro", replay);
  }, []); // eslint-disable-line

  const count = done.filter(Boolean).length;
  useEffect(() => { if (active && count === 3) { const id = window.setTimeout(finish, 450); return () => clearTimeout(id); } }, [count, active]); // eslint-disable-line
  useEffect(() => { if (live.current) live.current.textContent = count === 3 ? t.ready : `${t.steps[count] ?? ""}…`; }, [count, t]);

  const pct = Math.round((count / 3) * 100);
  return (
    <div className={`genesis ${leaving ? "is-leaving" : ""} ${active ? "is-active" : ""}`} data-step={count} role="dialog" aria-modal="false" aria-label={t.entering}>
      <div className="genesis__stage" aria-hidden="true">
        <svg className="genesis__web" viewBox="-200 -200 400 400">
          {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; const x = Math.cos(a) * 120, y = Math.sin(a) * 120; return (
            <g key={i} style={{ ["--i" as any]: i }}><line x1="0" y1="0" x2={x} y2={y} /><circle cx={x} cy={y} r="3" /></g>); })}
          <circle className="genesis__ring" r="120" />
        </svg>
        <span className="genesis__dot" />
        <img className="genesis__mark logo--onDark" src="/brand/pureminds-logo-white.png" alt="" width={260} height={56} /><img className="genesis__mark logo--onLight" src="/brand/pureminds-logo-navy.png" alt="" width={260} height={56} />
      </div>
      <div className="genesis__ui">
        <ol className="genesis__steps">{t.steps.map((s, i) => <li key={s} className={done[i] ? "is-done" : ""}>{s}</li>)}</ol>
        <p className="genesis__pct"><span className="num">{pct}</span><span>%</span></p>
        <p className="sr" aria-live="polite" ref={live} />
        <div className="genesis__btns">
          <button className={`chip ${withSound ? "is-on" : ""}`} aria-pressed={withSound} onClick={() => { const on = !withSound; setWithSound(on); prefsStore.setSound(on); }}>{withSound ? t.soundOn : t.sound}</button>
          <button className="chip" onClick={finish}>{t.skip}</button>
        </div>
      </div>
    </div>
  );
}
