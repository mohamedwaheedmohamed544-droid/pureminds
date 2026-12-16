"use client";
import { useEffect, useRef, useState } from "react";
import { dict, type Locale } from "@/lib/i18n";
import { TOPICS, contactSchema } from "@/lib/leads";
import { track } from "@/components/ui/Consent";

export default function ContactForm({ locale, email }: { locale: Locale; email: string }) {
  const t = dict[locale]; const c = t.contact;
  const [f, setF] = useState({ topic: "project", name: "", email: "", phone: "", org: "", message: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [ref, setRef] = useState("");
  const started = useRef(Date.now()); const form = useRef<HTMLFormElement>(null);
  useEffect(() => { const q = new URLSearchParams(location.search).get("topic"); if (q && (TOPICS as readonly string[]).includes(q)) setF((s) => ({ ...s, topic: q })); }, []);
  const set = (k: string, v: any) => { setF((s) => ({ ...s, [k]: v })); setErrors((e) => { const n = { ...e }; delete n[k]; return n; }); };
  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const payload = { type: "contact", locale, ...f };
    const p = contactSchema.safeParse(payload);
    if (!p.success) {
      const e: Record<string, string> = {};
      p.error.issues.forEach((i) => { const k = String(i.path[0]); e[k] = k === "email" ? t.brief.invalidEmail : k === "phone" ? t.brief.invalidPhone : t.brief.required; });
      setErrors(e); requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus()); return;
    }
    setState("sending");
    if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1") { await new Promise((r) => setTimeout(r, 500)); setRef(`PREVIEW-${Date.now().toString(36).toUpperCase()}`); setState("done"); track("lead_submit", { form: "contact", preview: true }); return; }
    const fd = new FormData(); fd.set("payload", JSON.stringify(payload)); fd.set("t", String(started.current)); fd.set("website", (form.current?.querySelector<HTMLInputElement>("input[name=website]")?.value) || "");
    try { const r = await fetch("/api/leads/", { method: "POST", body: fd }); const j = await r.json(); if (!r.ok || !j.ok) throw 0; setRef(j.id); setState("done"); track("lead_submit", { form: "contact", topic: f.topic }); } catch { setState("error"); }
  };
  if (state === "done") return <div className="panel" role="status"><h2 style={{ fontSize: "var(--t-xl)" }}>{t.brief.success}</h2><p style={{ marginTop: 10 }}>{t.brief.successBody}: <strong className="num">{ref}</strong></p>{ref.startsWith("PREVIEW") && <p className="alert" style={{ marginTop: 16 }}>{t.brief.previewNote}</p>}</div>;
  const inv = (k: string) => ({ "aria-invalid": errors[k] ? (true as const) : undefined, "aria-describedby": errors[k] ? `ce-${k}` : undefined });
  const Err = ({ k }: { k: string }) => errors[k] ? <span className="err" id={`ce-${k}`} role="alert">{errors[k]}</span> : null;
  return (
    <form ref={form} className="form" onSubmit={submit} noValidate>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <fieldset className="field"><legend>{c.topic}</legend><div className="opts">{TOPICS.map((x) => <label className="opt" key={x}><input type="radio" name="topic" checked={f.topic === x} onChange={() => set("topic", x)} /><span>{c.topics[x]}</span></label>)}</div></fieldset>
      <div className="two" style={{ gap: 24 }}>
        <div className="field"><label htmlFor="c-name">{t.brief.name}<span className="req" aria-hidden>*</span></label><input id="c-name" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" {...inv("name")} /><Err k="name" /></div>
        <div className="field"><label htmlFor="c-org">{t.brief.org}</label><input id="c-org" value={f.org} onChange={(e) => set("org", e.target.value)} autoComplete="organization" /></div>
        <div className="field"><label htmlFor="c-email">{t.brief.email}<span className="req" aria-hidden>*</span></label><input id="c-email" type="email" dir="ltr" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" {...inv("email")} /><Err k="email" /></div>
        <div className="field"><label htmlFor="c-phone">{t.brief.phone}</label><input id="c-phone" type="tel" dir="ltr" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" {...inv("phone")} /><Err k="phone" /></div>
      </div>
      <div className="field"><label htmlFor="c-msg">{c.message}<span className="req" aria-hidden>*</span></label><textarea id="c-msg" value={f.message} onChange={(e) => set("message", e.target.value)} {...inv("message")} /><Err k="message" /></div>
      <label className="check"><input type="checkbox" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} {...inv("consent")} /><span>{t.brief.consent}<span className="req" aria-hidden>*</span></span></label><Err k="consent" />
      {state === "error" && <p className="alert" role="alert">{t.brief.errorGeneric} <a href={`mailto:${email}`} dir="ltr">{email}</a></p>}
      <div><button className="btn btn--primary" type="submit" disabled={state === "sending"} aria-busy={state === "sending"}>{state === "sending" ? t.brief.sending : c.send}</button></div>
    </form>
  );
}
