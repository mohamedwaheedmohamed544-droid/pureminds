// Lead intake endpoint (server deployments only — excluded from the static preview build).
// Security: schema validation, honeypot, minimum fill time, size/type limits on uploads, per-IP rate limit,
// no external delivery unless LEADS_ENABLE_DELIVERY=true and a webhook URL are configured.
import { NextResponse } from "next/server";
import { randomUUID, createHmac } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { briefSchema, categorise, contactSchema } from "@/lib/leads";

export const runtime = "nodejs";

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  arr.push(now); hits.set(ip, arr); return arr.length > 5;
}
const ALLOWED = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation"]);
const MAX_FILE = 10 * 1024 * 1024;

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });

  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 }); }

  // Spam protection: honeypot + time-to-complete (bots submit instantly)
  if ((form.get("website") as string)?.length) return NextResponse.json({ ok: true, id: "ok" });
  const started = Number(form.get("t") || 0);
  if (!started || Date.now() - started < 4000) return NextResponse.json({ ok: false, error: "too_fast" }, { status: 400 });

  let payload: any;
  try { payload = JSON.parse(String(form.get("payload") || "{}")); } catch { return NextResponse.json({ ok: false, error: "bad_payload" }, { status: 400 }); }
  const schema = payload.type === "brief" ? briefSchema : contactSchema;
  const parsed = schema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "validation", issues: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 422 });

  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 3);
  for (const f of files) if (!ALLOWED.has(f.type) || f.size > MAX_FILE) return NextResponse.json({ ok: false, error: "file_rejected" }, { status: 422 });

  const id = `PM-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${randomUUID().slice(0, 6).toUpperCase()}`;
  const lead = {
    id, receivedAt: new Date().toISOString(), source: "website", ...parsed.data,
    category: parsed.data.type === "brief" ? categorise(parsed.data as any) : { primary: "contact", topic: (parsed.data as any).topic },
    attachments: files.map((f) => ({ name: f.name, type: f.type, size: f.size })), // file bytes are not stored without approved storage
    status: "new",
  };

  // Local development store (never enabled on serverless by default)
  if (process.env.LEADS_WRITE_LOCAL === "true") {
    const dir = path.join(process.cwd(), "data", "leads"); await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${id}.json`), JSON.stringify(lead, null, 2));
  }

  // External delivery (CRM / automation webhook) — only with explicit authorisation
  let delivered = false;
  if (process.env.LEADS_ENABLE_DELIVERY === "true" && process.env.LEADS_WEBHOOK_URL) {
    const body = JSON.stringify(lead);
    const sig = process.env.LEADS_WEBHOOK_SECRET ? createHmac("sha256", process.env.LEADS_WEBHOOK_SECRET).update(body).digest("hex") : "";
    try {
      const r = await fetch(process.env.LEADS_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json", "x-pm-signature": sig }, body, signal: AbortSignal.timeout(8000) });
      delivered = r.ok;
    } catch { delivered = false; }
  }
  const stored = process.env.LEADS_WRITE_LOCAL === "true";
  if (!delivered && !stored) {
    // No approved destination: do not pretend the lead was received.
    console.warn(`[leads] ${id} rejected: no delivery destination configured`);
    return NextResponse.json({ ok: false, error: "delivery_not_configured" }, { status: 503 });
  }
  return NextResponse.json({ ok: true, id, delivered, category: lead.category });
}
