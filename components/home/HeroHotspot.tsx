"use client";
import { store } from "@/lib/store";
import { uiSound } from "@/lib/audio";

/** An accessible hotspot over the Creative Nucleus: activating it makes the nucleus pulse (and chime if sound is on). */
export default function HeroHotspot({ label }: { label: string }) {
  return (
    <button className="hotspot" aria-label={label} title={label}
      onClick={(e) => { store.set({ pulse: store.get().pulse + 1 }); uiSound("tick", e.clientX); }}>
      <span aria-hidden="true" />
    </button>
  );
}
