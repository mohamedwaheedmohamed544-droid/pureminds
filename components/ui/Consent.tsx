"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { href, type Locale } from "@/lib/i18n";

/**
 * Consent manager. No analytics/marketing provider is installed; conversion events are pushed to
 * window.dataLayer ONLY after consent, so a tag manager can be connected later without code changes.
 */
const KEY = "pm-consent";
export type ConsentState = { analytics: boolean; ts: number };

export function track(event: string, data: Record<string, unknown> = {}) {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || "null") as ConsentState | null;
    if (!c?.analytics) return;
    const w = window as any; w.dataLayer = w.dataLayer || []; w.dataLayer.push({ event, ...data });
  } catch {}
}

export default function Consent({ locale }: { locale: Locale }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let need = false; try { need = !localStorage.getItem(KEY); } catch {}
    if (!need) return;
    const id = window.setTimeout(() => setShow(true), 2500); // non-blocking: appears after the page has settled
    return () => clearTimeout(id);
  }, []);
  const save = (analytics: boolean) => { try { localStorage.setItem(KEY, JSON.stringify({ analytics, ts: Date.now() })); } catch {} setShow(false); };
  if (!show) return null;
  const ar = locale === "ar";
  return (
    <div className="consent" role="region" aria-label={ar ? "إعدادات ملفات الارتباط" : "Cookie settings"}>
      <p>{ar ? "نستخدم ملفات ارتباط ضرورية لتشغيل الموقع. بموافقتك، نستخدم أيضًا قياسًا مجهول الهوية لتحسين التجربة." : "We use essential storage to run this site. With your consent we also use anonymous measurement to improve it."}{" "}
        <Link href={href(locale, "legal/cookies")}>{ar ? "التفاصيل" : "Details"}</Link></p>
      <div className="consent__btns">
        <button className="btn btn--ghost btn--sm" onClick={() => save(false)}>{ar ? "الضرورية فقط" : "Essential only"}</button>
        <button className="btn btn--primary btn--sm" onClick={() => save(true)}>{ar ? "قبول" : "Accept"}</button>
      </div>
    </div>
  );
}
