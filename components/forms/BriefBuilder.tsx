"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { dict, type Locale } from "@/lib/i18n";
import { BUDGETS, ORG_TYPES, SERVICES, TIMELINES, briefSchema, categorise } from "@/lib/leads";
import { track } from "@/components/ui/Consent";

type Rec = { key: string; color: string; ar: [string, string]; en: [string, string] };
// What the visitor's selections map to inside PureMinds (capabilities, companies, assets) — from the profile.
const RECS: Record<string, Rec[]> = {
  events: [{ key: "cap-events", color: "var(--c-amber)", ar: ["المعارض والمؤتمرات والفعاليات", "من التخطيط والتصميم إلى التشغيل الكامل للحدث"], en: ["Exhibitions, Conferences & Events", "From planning and design to full event operation"] }],
  campaigns: [{ key: "cap-campaigns", color: "var(--c-cyan)", ar: ["الحملات والمراكز الإعلامية", "حضور إعلامي يبدأ برسالة واضحة ويستمر بالأثر"], en: ["Campaigns & Media Centers", "Media presence from a clear message to lasting impact"] }],
  production: [{ key: "cap-production", color: "var(--c-teal)", ar: ["الإنتاج والحلول الإبداعية", "قدرات تحوّل الفكرة إلى محتوى وتجربة"], en: ["Production & Creative Solutions", "Turning ideas into content and experience"] }],
  exhibitions: [{ key: "globalmind", color: "#fff", ar: ["GlobalMind", "تصنيع الأجنحة والمنصات والديكورات"], en: ["GlobalMind", "Pavilion, stage and set fabrication"] }],
  fabrication: [{ key: "globalmind", color: "#fff", ar: ["GlobalMind", "تصنيع الأجنحة والمنصات والديكورات"], en: ["GlobalMind", "Pavilion, stage and set fabrication"] }],
  technical: [{ key: "studio", color: "#fff", ar: ["استوديو بيورمايندز", "شاشات، أنظمة صوت، إضاءة ونظام تعليق"], en: ["PureMinds Studio", "Video wall, audio, lighting and rigging"] }],
  film: [{ key: "dv", color: "#fff", ar: ["dv Advertising Agency", "إنتاج الأفلام والإعلانات"], en: ["dv Advertising Agency", "Film and commercial production"] }, { key: "daily", color: "#fff", ar: ["PURE DAILY", "التغطيات والتصوير الجوي والمونتاج"], en: ["PURE DAILY", "Coverage, drone filming and editing"] }],
  broadcast: [{ key: "studio", color: "#fff", ar: ["استوديو بيورمايندز", "إنتاج إعلامي وبث مباشر"], en: ["PureMinds Studio", "Media production and live broadcast"] }],
  post: [{ key: "post", color: "#fff", ar: ["PURE POST", "مونتاج، تصحيح ألوان، مؤثرات بصرية"], en: ["PURE POST", "Editing, colour grading and VFX"] }],
  ai: [{ key: "ai", color: "#fff", ar: ["pure AI Lab", "مختبر الذكاء الاصطناعي الإبداعي"], en: ["pure AI Lab", "Creative AI lab"] }],
  digital: [{ key: "heron", color: "#fff", ar: ["Heron", "التسويق الرقمي والإعلانات الممولة"], en: ["Heron", "Digital marketing and paid media"] }],
  pr: [{ key: "heron", color: "#fff", ar: ["Heron", "العلاقات العامة واستراتيجية الاتصال"], en: ["Heron", "PR and communication strategy"] }],
  campaignsSvc: [{ key: "think", color: "#fff", ar: ["Think", "الإعلان والتسويق وإدارة التواصل الاجتماعي"], en: ["Think", "Advertising, marketing and social media"] }],
  content: [{ key: "wordup", color: "#fff", ar: ["WordUp Creative Studio", "المفاهيم الإبداعية والهوية البصرية"], en: ["WordUp Creative Studio", "Creative concepts and visual identity"] }],
  print: [{ key: "kees", color: "#fff", ar: ["Kees", "الطباعة والبنرات والمطبوعات"], en: ["Kees", "Print, banners and collateral"] }],
};

type Form = { services: string[]; objectives: string; timeline: string; budget: string; location: string; extra: string; org: string; orgType: string; name: string; email: string; phone: string; consent: boolean; marketing: boolean };
const EMPTY: Form = { services: [], objectives: "", timeline: "", budget: "", location: "", extra: "", org: "", orgType: "", name: "", email: "", phone: "", consent: false, marketing: false };
const DRAFT = "pm-brief-draft";

export default function BriefBuilder({ locale, email }: { locale: Locale; email: string }) {
  const t = dict[locale].brief; const ar = locale === "ar";
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(EMPTY);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [result, setResult] = useState<{ id: string; preview: boolean } | null>(null);
  const started = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { try { const d = sessionStorage.getItem(DRAFT); if (d) setF({ ...EMPTY, ...JSON.parse(d), consent: false }); } catch {} }, []);
  useEffect(() => { try { sessionStorage.setItem(DRAFT, JSON.stringify({ ...f, consent: false })); } catch {} }, [f]);
  useEffect(() => { if (step > 0) headingRef.current?.focus(); }, [step]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setF((s) => ({ ...s, [k]: v })); setErrors((e) => { const n = { ...e }; delete n[k]; return n; }); };
  const toggle = (s: string) => set("services", f.services.includes(s) ? f.services.filter((x) => x !== s) : [...f.services, s]);

  const recs = useMemo(() => {
    if (!f.services.length) return [];
    const cat = categorise({ services: f.services as any, budget: (f.budget || "na") as any, timeline: (f.timeline || "later") as any, orgType: (f.orgType || "private") as any });
    const out: Rec[] = []; const seen = new Set<string>();
    const add = (r?: Rec[]) => r?.forEach((x) => { if (!seen.has(x.key)) { seen.add(x.key); out.push(x); } });
    cat.capabilities.forEach((c) => add(RECS[c]));
    f.services.forEach((s) => add(RECS[s === "campaigns" ? "campaignsSvc" : s]));
    return out.slice(0, 7);
  }, [f.services, f.budget, f.timeline, f.orgType]);

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 0 && !f.services.length) e.services = t.required;
    if (s === 1) { if (f.objectives.trim().length < 10) e.objectives = t.required; if (!f.timeline) e.timeline = t.required; if (!f.budget) e.budget = t.required; }
    if (s === 2) {
      if (f.org.trim().length < 2) e.org = t.required; if (!f.orgType) e.orgType = t.required; if (f.name.trim().length < 2) e.name = t.required;
      if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = t.invalidEmail; if (!/^[+0-9 ()-]{7,30}$/.test(f.phone)) e.phone = t.invalidPhone; if (!f.consent) e.consent = t.required;
    }
    setErrors(e);
    if (Object.keys(e).length) requestAnimationFrame(() => {
      const el = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']");
      (el?.matches("input,select,textarea,button") ? el : el?.querySelector<HTMLElement>("input,select,textarea"))?.focus();
    });
    return !Object.keys(e).length;
  };
  const next = () => { if (validate(step)) setStep(step + 1); };
  const onFiles = (list: FileList | null) => {
    const ok = Array.from(list || []).filter((x) => x.size <= 10 * 1024 * 1024 && /pdf|word|presentation|image/.test(x.type)).slice(0, 3);
    setFiles(ok); if (list && ok.length < list.length) setErrors((e) => ({ ...e, files: t.filesHelp })); else setErrors((e) => { const n = { ...e }; delete n.files; return n; });
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (step < 3) return next();
    const payload = { type: "brief", locale, ...f };
    const parsed = briefSchema.safeParse(payload);
    if (!parsed.success) { setStep(0); setErrors({ services: t.fixErrors }); return; }
    setState("sending");
    if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1") {
      const id = `PREVIEW-${Date.now().toString(36).toUpperCase()}`;
      try { sessionStorage.setItem(`pm-lead-${id}`, JSON.stringify({ ...parsed.data, category: categorise(parsed.data), files: files.map((x) => x.name) })); sessionStorage.removeItem(DRAFT); } catch {}
      await new Promise((r) => setTimeout(r, 600));
      setResult({ id, preview: true }); setState("done"); track("lead_submit", { form: "brief", preview: true }); return;
    }
    const fd = new FormData();
    fd.set("payload", JSON.stringify(payload)); fd.set("t", String(started.current));
    fd.set("website", (formRef.current?.querySelector<HTMLInputElement>("input[name=website]")?.value) || "");
    files.forEach((x) => fd.append("files", x));
    try {
      const r = await fetch("/api/leads/", { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error);
      try { sessionStorage.removeItem(DRAFT); } catch {}
      setResult({ id: j.id, preview: false }); setState("done"); track("lead_submit", { form: "brief", tier: j.category?.tier });
    } catch { setState("error"); }
  };

  if (state === "done" && result) return (
    <div className="panel" role="status" aria-live="polite" tabIndex={-1}>
      <h2 style={{ fontSize: "var(--t-xl)" }}>{t.success}</h2>
      <p style={{ marginTop: 12 }}>{t.successBody}: <strong className="num">{result.id}</strong></p>
      <p style={{ color: "var(--fg-2)", marginTop: 8 }}>{t.successNext}</p>
      {result.preview && <p className="alert" style={{ marginTop: 20 }}>{t.previewNote}</p>}
    </div>
  );

  const Err = ({ k }: { k: string }) => errors[k] ? <span className="err" id={`e-${k}`} role="alert">{errors[k]}</span> : null;
  const inv = (k: string) => ({ "aria-invalid": errors[k] ? (true as const) : undefined, "aria-describedby": errors[k] ? `e-${k}` : undefined });

  return (
    <div className="brief">
      <form ref={formRef} className="form" onSubmit={submit} noValidate>
        <ol className="steps" tabIndex={0} aria-label={ar ? "خطوات الطلب" : "Brief steps"}>
          {t.steps.map((s, i) => <li key={s} aria-current={i === step ? "step" : undefined} className={i < step ? "done" : ""}>{s}</li>)}
        </ol>
        <h2 ref={headingRef} tabIndex={-1} className="sr">{t.steps[step]}</h2>
        <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

        {step === 0 && (
          <fieldset className="field">
            <legend>{t.services}<span className="req" aria-hidden>*</span></legend>
            <div className="opts" role="group" {...inv("services")}>
              {SERVICES.map((s) => (
                <label className="opt" key={s}><input type="checkbox" checked={f.services.includes(s)} onChange={() => toggle(s)} /><span>{t.serviceOptions[s]}</span></label>
              ))}
            </div>
            <Err k="services" />
          </fieldset>
        )}

        {step === 1 && (<>
          <div className="field"><label htmlFor="objectives">{t.objectives}<span className="req" aria-hidden>*</span></label>
            <textarea id="objectives" value={f.objectives} onChange={(e) => set("objectives", e.target.value)} required maxLength={3000} {...inv("objectives")} /><Err k="objectives" /></div>
          <fieldset className="field"><legend>{t.timeline}<span className="req" aria-hidden>*</span></legend>
            <div className="opts" {...inv("timeline")}>{TIMELINES.map((x) => <label className="opt" key={x}><input type="radio" name="timeline" checked={f.timeline === x} onChange={() => set("timeline", x)} /><span>{t.timelines[x]}</span></label>)}</div><Err k="timeline" /></fieldset>
          <fieldset className="field"><legend>{t.budget}<span className="req" aria-hidden>*</span></legend>
            <div className="opts" {...inv("budget")}>{BUDGETS.map((x) => <label className="opt" key={x}><input type="radio" name="budget" checked={f.budget === x} onChange={() => set("budget", x)} /><span>{t.budgets[x]}</span></label>)}</div><Err k="budget" /></fieldset>
          <div className="field"><label htmlFor="location">{t.location}</label><input id="location" value={f.location} onChange={(e) => set("location", e.target.value)} autoComplete="address-level2" /></div>
          <div className="field"><label htmlFor="extra">{t.extra}</label><textarea id="extra" value={f.extra} onChange={(e) => set("extra", e.target.value)} maxLength={3000} /></div>
          <div className="field"><label htmlFor="files">{t.files}</label><input id="files" type="file" multiple accept=".pdf,.docx,.pptx,image/*" onChange={(e) => onFiles(e.target.files)} aria-describedby="files-help" /><span className="help" id="files-help">{t.filesHelp}</span><Err k="files" />
            {files.length > 0 && <ul className="help">{files.map((x) => <li key={x.name}>{x.name}</li>)}</ul>}</div>
        </>)}

        {step === 2 && (<>
          <div className="two" style={{ gap: 24 }}>
            <div className="field"><label htmlFor="org">{t.org}<span className="req" aria-hidden>*</span></label><input id="org" value={f.org} onChange={(e) => set("org", e.target.value)} autoComplete="organization" {...inv("org")} /><Err k="org" /></div>
            <div className="field"><label htmlFor="orgType">{t.orgType}<span className="req" aria-hidden>*</span></label>
              <select id="orgType" value={f.orgType} onChange={(e) => set("orgType", e.target.value)} {...inv("orgType")}><option value="">—</option>{ORG_TYPES.map((x) => <option key={x} value={x}>{t.orgTypes[x]}</option>)}</select><Err k="orgType" /></div>
            <div className="field"><label htmlFor="name">{t.name}<span className="req" aria-hidden>*</span></label><input id="name" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" {...inv("name")} /><Err k="name" /></div>
            <div className="field"><label htmlFor="email">{t.email}<span className="req" aria-hidden>*</span></label><input id="email" type="email" dir="ltr" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" inputMode="email" {...inv("email")} /><Err k="email" /></div>
            <div className="field"><label htmlFor="phone">{t.phone}<span className="req" aria-hidden>*</span></label><input id="phone" type="tel" dir="ltr" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" inputMode="tel" placeholder="+966" {...inv("phone")} /><Err k="phone" /></div>
          </div>
          <label className="check"><input type="checkbox" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} {...inv("consent")} /><span>{t.consent}<span className="req" aria-hidden>*</span></span></label><Err k="consent" />
          <label className="check"><input type="checkbox" checked={f.marketing} onChange={(e) => set("marketing", e.target.checked)} /><span>{t.marketing}</span></label>
        </>)}

        {step === 3 && (
          <dl className="review-list">
            <dt>{t.services}</dt><dd>{f.services.map((s) => t.serviceOptions[s as keyof typeof t.serviceOptions]).join(ar ? "، " : ", ")}</dd>
            <dt>{t.objectives}</dt><dd>{f.objectives}</dd>
            <dt>{t.timeline}</dt><dd>{t.timelines[f.timeline as keyof typeof t.timelines]}</dd>
            <dt>{t.budget}</dt><dd>{t.budgets[f.budget as keyof typeof t.budgets]}</dd>
            {f.location && <><dt>{t.location}</dt><dd>{f.location}</dd></>}
            <dt>{t.org}</dt><dd>{f.org} — {t.orgTypes[f.orgType as keyof typeof t.orgTypes]}</dd>
            <dt>{t.name}</dt><dd>{f.name} · <span dir="ltr">{f.email}</span> · <span dir="ltr">{f.phone}</span></dd>
            {files.length > 0 && <><dt>{t.files}</dt><dd>{files.map((x) => x.name).join(", ")}</dd></>}
          </dl>
        )}

        {state === "error" && <p className="alert" role="alert">{t.errorGeneric} <a href={`mailto:${email}`} dir="ltr" style={{ textDecoration: "underline" }}>{email}</a></p>}
        <div className="form__nav">
          {step > 0 ? <button type="button" className="btn btn--ghost" onClick={() => setStep(step - 1)}>{t.prev}</button> : <span />}
          {step < 3 ? <button type="button" className="btn btn--primary" onClick={next}>{t.next}</button>
            : <button type="submit" className="btn btn--primary" disabled={state === "sending"} aria-busy={state === "sending"}>{state === "sending" ? t.sending : t.submit}</button>}
        </div>
      </form>
      <aside className="brief__aside panel" aria-live="polite">
        <h2 style={{ fontSize: "1.1rem" }}>{t.recommended}</h2>
        {recs.length ? <ul className="recs">{recs.map((r) => <li className="rec" key={r.key} style={{ ["--r" as any]: r.color }}><strong>{r[locale][0]}</strong><span>{r[locale][1]}</span></li>)}</ul>
          : <p style={{ color: "var(--fg-3)", marginTop: 12, fontSize: "var(--t-sm)" }}>{t.recommendNone}</p>}
      </aside>
    </div>
  );
}
