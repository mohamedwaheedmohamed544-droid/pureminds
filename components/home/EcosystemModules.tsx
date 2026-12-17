"use client";
import Link from "next/link";
import { useState } from "react";
import { href, type Locale } from "@/lib/i18n";

type Item = { slug: string; name: string; role: string; desc: string; relation: string; relationLabel: string; caps: string[] };

/**
 * One connected ecosystem as an architectural colonnade: each company is a standing module around PureMinds.
 * Opening a module reveals its verified description, the worlds it serves and a link to its page.
 * Fully keyboard-operable (real buttons with aria-expanded); no WebGL needed.
 */
export default function EcosystemModules({ locale, items, capNames, labels }: {
  locale: Locale; items: Item[]; capNames: Record<string, string>; labels: { serves: string; more: string; core: string; logoPending: string };
}) {
  const [open, setOpen] = useState<string | null>(items[0]?.slug ?? null);
  return (
    <div className="eco4">
      <div className="eco4__core" aria-hidden="true"><span>PureMinds</span></div>
      <ul className="eco4__row">
        {items.map((it, i) => {
          const on = open === it.slug;
          return (
            <li key={it.slug} className={`eco4__mod ${on ? "is-open" : ""}`} style={{ ["--i" as any]: i }} data-relation={it.relation}>
              <button className="eco4__head" aria-expanded={on} aria-controls={`eco-${it.slug}`} onClick={() => setOpen(on ? null : it.slug)}>
                <span className="eco4__name" lang="en" dir="ltr">{it.name}</span>
                <span className="eco4__role">{it.role}</span>
                <span className="eco4__rel">{it.relationLabel}</span>
              </button>
              <div className="eco4__body" id={`eco-${it.slug}`} hidden={!on}>
                <p>{it.desc}</p>
                <p className="eco4__serves"><span>{labels.serves}</span> {it.caps.map((c) => capNames[c]).filter(Boolean).join(locale === "ar" ? "، " : ", ")}</p>
                <Link className="link" href={href(locale, `ecosystem/${it.slug}`)}>{labels.more}<span className="sr"> — {it.name}</span></Link>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="note">{labels.logoPending}</p>
    </div>
  );
}
