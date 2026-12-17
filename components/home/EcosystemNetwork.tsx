"use client";
import Link from "next/link";
import { useState } from "react";
import { href, type Locale } from "@/lib/i18n";
import { store } from "@/lib/store";

type E = { slug: string; name: string; role: string; desc: string; relation: "owned" | "partner"; relationLabel: string; caps: string[] };

/** Interactive network: PureMinds at the core, six businesses as keyboard-accessible nodes. */
export default function EcosystemNetwork({ locale, items, capNames, labels }: {
  locale: Locale; items: E[]; capNames: Record<string, string>; labels: { select: string; caps: string; more: string; core: string };
}) {
  const [active, setActive] = useState(0);
  const W = 640, H = 520, cx = W / 2, cy = H / 2, R = 200;
  const pos = items.map((_, i) => { const a = (i / items.length) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * R * 1.15, cy + Math.sin(a) * R] as const; });
  const e = items[active];
  const select = (i: number) => { setActive(i); store.set({ focusNode: i }); };

  return (
    <div className="eco">
      <svg className="eco__svg" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={labels.select}>
        {pos.map(([x, y], i) => <line key={`l${i}`} className={`eco__link ${i === active ? "is-on" : ""}`} x1={cx} y1={cy} x2={x} y2={y} />)}
        {pos.map(([x, y], i) => { const [x2, y2] = pos[(i + 1) % pos.length]; return <line key={`r${i}`} className="eco__link" x1={x} y1={y} x2={x2} y2={y2} opacity=".35" />; })}
        <g className="eco__core" aria-hidden="true">
          <circle cx={cx} cy={cy} r="58" strokeWidth="1.5" />
          <image href="/brand/pureminds-logo-white.png" x={cx - 46} y={cy - 10} width="92" height="20" />
        </g>
        {items.map((it, i) => {
          const [x, y] = pos[i];
          return (
            <g key={it.slug} className={`eco__node is-${it.relation} ${i === active ? "is-on" : ""}`} tabIndex={0} role="button" aria-pressed={i === active}
              onClick={() => select(i)} onMouseEnter={() => select(i)} onFocus={() => select(i)}
              onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); select(i); } if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { ev.preventDefault(); (ev.currentTarget.parentNode?.querySelectorAll<SVGGElement>(".eco__node")[(i + 1) % items.length])?.focus(); } if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { ev.preventDefault(); (ev.currentTarget.parentNode?.querySelectorAll<SVGGElement>(".eco__node")[(i - 1 + items.length) % items.length])?.focus(); } }}>
              <circle className="eco__hit" cx={x} cy={y} r="58" fill="transparent" aria-hidden="true" />
              <circle className="ring" cx={x} cy={y} r="40" strokeWidth="1.5" />
              <text x={x} y={y + 62} textAnchor="middle">{it.name}</text>
              <text className="sub" x={x} y={y + 80} textAnchor="middle">{it.role}</text>
              <circle cx={x} cy={y} r="4" fill="#fff" />
            </g>
          );
        })}
      </svg>
      <div className="eco__panel" aria-live="polite">
        <span className={`badge ${e.relation === "owned" ? "badge--owned" : ""}`}>{e.relationLabel}</span>
        <h3 style={{ marginTop: 14 }}>{e.name}</h3>
        <p className="kicker">{e.role}</p>
        <p style={{ color: "var(--fg-2)", marginTop: 12 }}>{e.desc}</p>
        <p style={{ marginTop: 18, fontSize: "var(--t-xs)", color: "var(--fg-3)" }}>{labels.caps}</p>
        <p style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          {e.caps.map((c) => <Link key={c} className="badge" href={href(locale, `capabilities/${c}`)}>{capNames[c]}</Link>)}
        </p>
        <Link className="link" style={{ marginTop: 20 }} href={href(locale, `ecosystem/${e.slug}`)}>{labels.more} — {e.name}</Link>
      </div>
    </div>
  );
}
