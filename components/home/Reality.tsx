"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { store } from "@/lib/store";
import { CORRIDOR } from "@/components/universe/shapes";
import { href, type Locale } from "@/lib/i18n";

type Item = { slug: string; title: string; cover: string; meta: string };

/**
 * Chapter 06 — From Imagination to Reality. The camera travels a corridor of portal frames in WebGL while real
 * project photographs materialise from the blueprint grid. The DOM keeps a synchronised, accessible caption track
 * (and becomes a plain horizontal gallery in Essential mode or without WebGL).
 */
export default function Reality({ locale, items, labels }: { locale: Locale; items: Item[]; labels: { title: string; intro: string; hint: string; n: string } }) {
  useEffect(() => { store.set({ corridor: items.map((i) => ({ src: i.cover, title: i.title })) }); }, [items]);
  // Only the active caption index is React state; the progress bar is painted directly (no render per scroll frame).
  const [active, setActive] = useState(-1);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => store.subscribe(() => {
    const { scene, sceneProgress: p } = store.get(); const on = scene === "reality";
    // Same geometry as the WebGL corridor: camera z = 9 → (2 - 13·spacing); a caption shows as its frame passes.
    const camZ = 9 + (2 - CORRIDOR.spacing * 13 - 9) * p;
    const next = on ? Math.max(0, Math.min(items.length - 1, Math.floor((9 - camZ + 2) / CORRIDOR.spacing) - 1)) : -1;
    setActive((a) => (a === next ? a : next));
    if (bar.current) bar.current.style.transform = `scaleX(${on ? p : 0})`;
  }), [items.length]);
  return (
    <section id="chapter-06" className="reality" data-scene="reality" aria-labelledby="reality-title" tabIndex={-1}>
      <div className="reality__sticky">
        <div className="wrap reality__head">
          <p className="eyebrow"><span className="eyebrow__n">{labels.n}</span><bdi>{labels.title}</bdi></p>
          <h2 id="reality-title" className="reality__title">{labels.title}</h2>
          <p className="reality__intro">{labels.intro}</p>
          <p className="reality__hint" aria-hidden="true"><i />{labels.hint}</p>
        </div>
        <ol className="reality__captions" aria-label={labels.title}>
          {items.map((it, i) => (
            <li key={it.slug} className={i === active ? "is-active" : ""}>
              <Link href={href(locale, `work/${it.slug}`)} tabIndex={i === active ? 0 : -1}>
                <span className="num">{String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
                <strong>{it.title}</strong><small>{it.meta}</small>
              </Link>
            </li>
          ))}
        </ol>
        <div className="reality__progress" aria-hidden="true"><i ref={bar} style={{ transform: "scaleX(0)" }} /></div>
      </div>
      {/* Essential / no-WebGL presentation of the same projects */}
      <ul className="reality__flat">
        {items.map((it) => (
          <li key={it.slug}><Link href={href(locale, `work/${it.slug}`)} className="gal__item"><img src={it.cover} alt="" loading="lazy" /><span><strong>{it.title}</strong><small>{it.meta}</small></span></Link></li>
        ))}
      </ul>
    </section>
  );
}
