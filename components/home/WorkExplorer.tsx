"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { mediaDims } from "@/lib/dims";
import { href, type Locale } from "@/lib/i18n";

type P = { slug: string; title: string; category: string; sector: string; year: number | null; cover: string; alt?: string };
type Opt = { id: string; name: string };

export default function WorkExplorer({ locale, projects, categories, sectors, labels, mode = "grid" }: {
  locale: Locale; projects: P[]; categories: Opt[]; sectors: Opt[];
  labels: { all: string; category: string; sector: string; empty: string; count: string; immersive?: string; grid?: string; prev?: string; next?: string }; mode?: "grid" | "track";
}) {
  const [view, setView] = useState<"grid" | "track">(mode);
  const track = useRef<HTMLDivElement>(null);
  const [cat, setCat] = useState<string | null>(null);
  const [sec, setSec] = useState<string | null>(null);
  const list = useMemo(() => projects.filter((p) => (!cat || p.category === cat) && (!sec || p.sector === sec)), [projects, cat, sec]);
  const countBy = (k: "category" | "sector", id: string) => projects.filter((p) => p[k] === id && (k === "category" ? !sec || p.sector === sec : !cat || p.category === cat)).length;
  const catName = (id: string) => categories.find((c) => c.id === id)?.name;
  const secName = (id: string) => sectors.find((c) => c.id === id)?.name;

  return (
    <div>
      <div className="filters" role="group" aria-label={labels.category}>
        <div className="filters__group">
          <span className="filters__label">{labels.category}</span>
          <button className="chip" aria-pressed={!cat} onClick={() => setCat(null)}>{labels.all}</button>
          {categories.filter((c) => projects.some((p) => p.category === c.id)).map((c) => { const n = countBy("category", c.id); return (
            <button key={c.id} className="chip" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}>{c.name} <span className="num">{n}</span></button>
          ); })}
        </div>
      </div>
      <div className="filters" role="group" aria-label={labels.sector}>
        <div className="filters__group">
          <span className="filters__label">{labels.sector}</span>
          <button className="chip" aria-pressed={!sec} onClick={() => setSec(null)}>{labels.all}</button>
          {sectors.filter((s) => projects.some((p) => p.sector === s.id)).map((s) => (
            <button key={s.id} className="chip" aria-pressed={sec === s.id} onClick={() => setSec(sec === s.id ? null : s.id)}>{s.name} <span className="num">{countBy("sector", s.id)}</span></button>
          ))}
        </div>
      </div>
      {labels.immersive && (
        <div className="viewtoggle" role="group" aria-label={`${labels.immersive} / ${labels.grid}`}>
          <button className="chip" aria-pressed={view === "track"} onClick={() => setView("track")}>{labels.immersive}</button>
          <button className="chip" aria-pressed={view === "grid"} onClick={() => setView("grid")}>{labels.grid}</button>
          {view === "track" && <span className="viewtoggle__nav">
            <button className="chip" aria-label={labels.prev} onClick={() => track.current?.scrollBy({ left: (document.dir === "rtl" ? 1 : -1) * track.current.clientWidth * 0.8, behavior: "smooth" })}>←</button>
            <button className="chip" aria-label={labels.next} onClick={() => track.current?.scrollBy({ left: (document.dir === "rtl" ? -1 : 1) * track.current.clientWidth * 0.8, behavior: "smooth" })}>→</button>
          </span>}
        </div>
      )}
      <p className="sr" aria-live="polite">{list.length} {labels.count}</p>
      {list.length === 0 ? <p className="empty">{labels.empty}</p> : (
        <div ref={track} className={view === "track" ? "showcase__track" : "pgrid"} data-lenis-prevent={view === "track" ? "" : undefined}
          tabIndex={view === "track" ? 0 : undefined} aria-label={view === "track" ? labels.immersive : undefined}
          onPointerMove={(e) => { const c = (e.target as HTMLElement).closest<HTMLElement>(".pcard"); if (!c || matchMedia("(pointer: coarse)").matches) return; const r = c.getBoundingClientRect(); c.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`); c.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`); }}
          onPointerLeave={() => track.current?.querySelectorAll<HTMLElement>(".pcard").forEach((c) => { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); })}>
          {list.map((p, i) => (
            <Link key={p.slug} href={href(locale, `work/${p.slug}`)} className={`pcard ${view === "grid" ? (i % 7 === 0 ? "pcard--lg" : "pcard--md") : ""}`}>
              <span className="pcard__media">
                <img src={p.cover} alt="" loading={i < 2 ? "eager" : "lazy"} decoding="async" {...mediaDims(p.cover)} />
                {p.alt && <img className="pcard__alt" src={p.alt} alt="" loading="lazy" decoding="async" {...mediaDims(p.alt)} />}
              </span>
              <span className="pcard__meta">
                <span className="pcard__tags">{catName(p.category)}{secName(p.sector) ? ` · ${secName(p.sector)}` : ""}{p.year ? ` · ${p.year}` : ""}</span>
                <span className="pcard__title">{p.title}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
