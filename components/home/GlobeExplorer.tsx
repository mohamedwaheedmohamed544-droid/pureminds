"use client";
import Link from "next/link";
import { useState } from "react";
import { href, type Locale } from "@/lib/i18n";

type L = { id: string; lat: number; lng: number; kind: string; name: string; country: string; event?: string; projects: { slug: string; title: string }[]; pending: boolean };

/** Beyond Borders: an editorial world map (Natural Earth land, static SVG mask) with project locations, driven by an accessible list. */
export default function GlobeExplorer({ locale, items, labels }: {
  locale: Locale; items: L[]; labels: { list: string; none: string; base: string; project: string; intl: string; country: string; pending: string; mapAlt: string };
}) {
  const [sel, setSel] = useState<string | null>(null);
  const pick = (l: L) => {
    const next = sel === l.id ? null : l.id;
    setSel(next);
  };
  const kindLabel = (k: string) => (k === "base" ? labels.base : k === "project" ? labels.project : k === "international" ? labels.intl : labels.country);
  return (
    <div className="foot">
      <div className="foot__stage map4" aria-hidden="true">
        <div className="map4__land" />
        {items.map((l) => (
          <span key={l.id} className={`map4__pin ${sel === l.id ? "is-on" : ""}`} data-kind={l.kind}
            style={{ left: `${((l.lng + 180) / 360) * 100}%`, top: `${((90 - l.lat) / 180) * 100}%` }}>
            {sel === l.id && <span className="map4__label">{l.name}</span>}
          </span>
        ))}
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
