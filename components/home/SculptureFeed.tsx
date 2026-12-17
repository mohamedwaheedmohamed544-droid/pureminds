"use client";
import { useEffect } from "react";
import { store } from "@/lib/store";

/** Hands real project photographs to the sculpture's cinematic screen. Renders nothing. */
export default function SculptureFeed({ items }: { items: { src: string; title: string }[] }) {
  useEffect(() => { store.set({ corridor: items }); }, [items]);
  return null;
}
