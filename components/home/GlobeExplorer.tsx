"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { href, type Locale } from "@/lib/i18n";
import { store } from "@/lib/store";

type L = { id: string; lat: number; lng: number; kind: string; name: string; country: string; event?: string; projects: { slug: string; title: string }[]; pending: boolean };

/** Accessible location list that steers the 3D globe. Works as a plain list without WebGL. */
export default function GlobeExplorer({ locale, items, labels }: {
  locale: Locale; items: L[]; labels: { list: string; none: string; base: string; project: string; intl: string; country: string; pending: string; mapAlt: string };
}) {
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => () => store.set({ globeTarget: null }), []);
  const pick = (l: L) => {
    const next = sel === l.id ? null : l.id;
    setSel(next);
    store.set({ globeTarget: next ? { lat: l.lat, lng: l.lng } : null });
  };
  const kindLabel = (k: string) => (k === "base" ? labels.base : k === "project" ? labels.project : k === "international" ? labels.intl : labels.country);
  return (
    <div className="foot">
      <div className="foot__stage" aria-hidden="true">
        <svg className="globe-fallback" viewBox="0 0 360 180" width="100%" role="img" aria-label={labels.mapAlt}>
          <rect width="360" height="180" fill="none" stroke="rgba(255,255,255,.15)" />
          {[30, 60, 90, 120, 150].map((y) => <line key={y} x1="0" x2="360" y1={y} y2={y} stroke="rgba(255,255,255,.08)" />)}
          {items.map((l) => <circle key={l.id} cx={l.lng + 180} cy={90 - l.lat} r={sel === l.id ? 5 : 3} fill={l.kind === "international" ? "#F6AA08" : l.kind === "country" ? "#fff" : "#F75226"} />)}
        </svg>
      </div>
      <div className="foot__panel">
        <div className="legend">
          <span><i style={{ background: "#F75226" }} />{labels.project}</span>
          <span><i style={{ background: "#F6AA08" }} />{labels.intl}</span>
          <span><i style={{ background: "#fff" }} />{labels.country}</span>
        </div>
        <p className="sr">{labels.list}</p>
        <ul className="loclist">
          {items.map((l) => (
            <li key={l.id}>
              <button className="loc" data-kind={l.kind} aria-pressed={sel === l.id} aria-expanded={sel === l.id} onClick={() => pick(l)}>
                <span className="loc__dot" aria-hidden="true" />
                <span><span className="loc__name">{l.name}</span> <span className="loc__c">{l.country !== l.name ? `· ${l.country}` : ""}</span></span>
                <span className="loc__c">{kindLabel(l.kind)}</span>
              </button>
              {sel === l.id && (
                <div className="loc__detail">
                  {l.event && <p><strong>{l.event}</strong></p>}
                  {l.projects.length ? <ul>{l.projects.map((p) => <li key={p.slug}><Link href={href(locale, `work/${p.slug}`)}>{p.title}</Link></li>)}</ul> : !l.event && <p>{labels.none}</p>}
                  {l.pending && <p style={{ color: "var(--fg-3)", fontSize: "var(--t-xs)" }}>{labels.pending}</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
