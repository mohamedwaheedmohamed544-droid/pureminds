"use client";
import { useEffect, useState, type ReactNode } from "react";

/** Editorial review notes. Hidden from visitors; shown when the URL contains ?review (for the PureMinds content team). */
export default function Review({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(new URLSearchParams(location.search).has("review")); }, []);
  if (!on) return null;
  return <aside className="review" aria-label="Editorial review">{children}</aside>;
}
