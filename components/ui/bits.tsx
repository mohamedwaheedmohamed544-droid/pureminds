import Link from "next/link";
import type { ReactNode } from "react";
import { dict, href, type Locale } from "@/lib/i18n";
import { mediaDims } from "@/lib/dims";
import type { Project } from "@/lib/content";
import { getCategories, getSectors } from "@/lib/content";

/** Headline split into words for the masked reveal. Renders as plain text for screen readers. */
export function Split({ text, as: Tag = "h2", className = "" }: { text: string; as?: "h1" | "h2" | "h3" | "p"; className?: string }) {
  return (
    <Tag className={`split ${className}`} data-split aria-label={text}>
      {text.split(" ").map((w, i, a) => (
        <span key={i}><span className="w" aria-hidden="true"><span>{w}</span></span>{i < a.length - 1 ? " " : ""}</span>
      ))}
    </Tag>
  );
}

export function Eyebrow({ n, children }: { n?: string; children: ReactNode }) {
  return <p className="eyebrow">{n && <span className="eyebrow__n">{n}</span>}<bdi>{children}</bdi></p>;
}

export function PageHero({ scene, eyebrow, title, intro, n, children, image, credit }: { scene: string; eyebrow: string; title: string; intro?: string; n?: string; children?: ReactNode; image?: { src: string; alt: string; width: number; height: number }; credit?: string }) {
  return (
    <section className={`phero${image ? " phero--media" : ""}`} data-scene={scene}>
      {image && (
        <figure className="phero__media">
          <img src={image.src} alt={image.alt} width={image.width} height={image.height} fetchPriority="high" />
          {credit && <figcaption className="phero__credit">{credit}</figcaption>}
        </figure>
      )}
      <div className="wrap">
        <Eyebrow n={n}>{eyebrow}</Eyebrow>
        {/[\u0600-\u06FF]/.test(title) ? <Split as="h1" text={title} className="phero__title" />
          : <h1 className="phero__title phero__title--latin" lang="en" dir="ltr">{title}</h1>}
        {intro && <p className="phero__intro" data-reveal data-delay="0.2">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function ProjectCard({ p, locale, size = "md", priority = false }: { p: Project; locale: Locale; size?: "sm" | "md" | "lg"; priority?: boolean }) {
  const cat = getCategories().find((c) => c.id === p.category);
  const sec = getSectors().find((s) => s.id === p.sector);
  return (
    <Link href={href(locale, `work/${p.slug}`)} className={`pcard pcard--${size}`} data-cat={p.category} data-sector={p.sector}>
      <span className="pcard__media">
        <img src={p.cover} alt="" loading={priority ? "eager" : "lazy"} decoding="async" {...mediaDims(p.cover)} />
        {p.gallery[0] && <img className="pcard__alt" src={p.gallery[0]} alt="" loading="lazy" decoding="async" {...mediaDims(p.gallery[0])} />}
      </span>
      <span className="pcard__meta">
        <span className="pcard__tags">{cat?.name[locale]}{sec ? ` · ${sec.name[locale]}` : ""}{p.year ? ` · ${p.year}` : ""}</span>
        <span className="pcard__title">{p.title}</span>
      </span>
    </Link>
  );
}

export function CTA({ locale, variant = "primary", to = "start-a-project", children }: { locale: Locale; variant?: "primary" | "ghost"; to?: string; children: ReactNode }) {
  return <Link className={`btn btn--${variant}`} href={href(locale, to)}><span>{children}</span><Arrow /></Link>;
}

export function Arrow() {
  return <svg className="arrow" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
}

export function Note({ locale, children }: { locale: Locale; children?: ReactNode }) {
  return <p className="note">{children ?? dict[locale].ui.photosFrom}</p>;
}
