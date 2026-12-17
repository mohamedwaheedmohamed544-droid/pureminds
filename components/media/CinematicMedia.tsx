"use client";
import { useEffect, useRef, useState } from "react";

export type MediaVideo = { mp4: string; webm?: string; poster?: string; hasAudio?: boolean; captions?: string };
type Props = {
  src: string; alt: string; video?: MediaVideo | null; className?: string; priority?: boolean; sizes?: string;
  labels?: { play: string; pause: string; unmute: string; mute: string };
};

/**
 * Reusable cinematic media: authentic photography by default, an authorised project film when one exists.
 * Video is muted, plays only while in view, never autoplays under reduced motion, Save-Data or Essential intensity,
 * always has a visible play/pause control, and an explicit unmute (which ducks the site soundtrack).
 */
export default function CinematicMedia({ src, alt, video, className = "", priority, sizes, labels }: Props) {
  const box = useRef<HTMLDivElement>(null); const vid = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false); const [playing, setPlaying] = useState(false); const [muted, setMuted] = useState(true);
  useEffect(() => {
    if (!video) return;
    const conn = (navigator as any).connection; const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAllowed(!reduced && !conn?.saveData && document.documentElement.dataset.intensity !== "essential");
  }, [video]);
  useEffect(() => {
    if (!allowed || !box.current) return;
    const io = new IntersectionObserver(([e]) => { const v = vid.current; if (!v) return; if (e.isIntersecting) v.play().then(() => setPlaying(true)).catch(() => {}); else { v.pause(); setPlaying(false); } }, { threshold: 0.35 });
    io.observe(box.current); return () => io.disconnect();
  }, [allowed]);
  const toggle = () => { const v = vid.current; if (!v) return; if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {}); else { v.pause(); setPlaying(false); } };
  return (
    <div ref={box} className={`cmedia ${className}`}>
      <img src={video?.poster ?? src} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" sizes={sizes} className="cmedia__img" />
      {video && allowed && (
        <video ref={vid} className="cmedia__vid" muted={muted} playsInline loop preload="none" poster={video.poster ?? src} data-pm-video aria-label={alt}>
          {video.webm && <source src={video.webm} type="video/webm" />}
          <source src={video.mp4} type="video/mp4" />
          {video.captions && <track kind="captions" src={video.captions} default />}
        </video>
      )}
      {video && allowed && labels && (
        <div className="cmedia__ctrl">
          <button type="button" onClick={toggle} aria-pressed={playing}>{playing ? labels.pause : labels.play}</button>
          {video.hasAudio && <button type="button" onClick={() => setMuted((m) => !m)} aria-pressed={!muted}>{muted ? labels.unmute : labels.mute}</button>}
        </div>
      )}
    </div>
  );
}
