// Shared lead schema + categorisation (used by the API route and mirrored client-side for previews).
import { z } from "zod";

export const SERVICES = ["strategy", "exhibitions", "conferences", "visitor", "interactive", "technical", "logistics", "campaigns", "digital", "pr", "film", "content", "broadcast", "post", "ai", "print", "fabrication"] as const;
export const ORG_TYPES = ["government", "semi", "private", "nonprofit", "international"] as const;
export const TIMELINES = ["urgent", "q", "h", "later"] as const;
export const BUDGETS = ["b1", "b2", "b3", "b4", "na"] as const;
export const TOPICS = ["project", "proposal", "meeting", "media", "careers", "other"] as const;

const phone = z.string().trim().max(30).regex(/^[+0-9 ()-]{7,30}$/);
export const briefSchema = z.object({
  type: z.literal("brief"),
  locale: z.enum(["ar", "en"]),
  services: z.array(z.enum(SERVICES)).min(1).max(SERVICES.length),
  objectives: z.string().trim().min(10).max(3000),
  timeline: z.enum(TIMELINES),
  budget: z.enum(BUDGETS),
  location: z.string().trim().max(200).optional().default(""),
  extra: z.string().trim().max(3000).optional().default(""),
  org: z.string().trim().min(2).max(200),
  orgType: z.enum(ORG_TYPES),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone,
  consent: z.literal(true),
  marketing: z.boolean().optional().default(false),
});
export const contactSchema = z.object({
  type: z.literal("contact"),
  locale: z.enum(["ar", "en"]),
  topic: z.enum(TOPICS),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: phone.optional().or(z.literal("")),
  org: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().min(10).max(5000),
  consent: z.literal(true),
});
export type Brief = z.infer<typeof briefSchema>;

const CAP_OF: Record<string, "events" | "campaigns" | "production"> = {
  strategy: "events", exhibitions: "events", conferences: "events", visitor: "events", interactive: "production", technical: "events", logistics: "events", fabrication: "events",
  campaigns: "campaigns", digital: "campaigns", pr: "campaigns", print: "campaigns",
  film: "production", content: "production", broadcast: "production", post: "production", ai: "production",
};

/** Deterministic lead categorisation for routing and prioritisation in a CRM. */
export function categorise(b: Pick<Brief, "services" | "budget" | "timeline" | "orgType">) {
  const counts: Record<string, number> = { events: 0, campaigns: 0, production: 0 };
  b.services.forEach((s) => counts[CAP_OF[s]]++);
  const primary = Object.entries(counts).sort((a, c) => c[1] - a[1])[0][0];
  const budgetScore = { b1: 1, b2: 2, b3: 3, b4: 4, na: 1 }[b.budget];
  const urgency = { urgent: 3, q: 2, h: 1, later: 0 }[b.timeline];
  const orgScore = b.orgType === "government" || b.orgType === "semi" ? 2 : 1;
  const breadth = Object.values(counts).filter(Boolean).length; // integrated multi-capability briefs
  const score = budgetScore * 2 + urgency + orgScore + breadth;
  return { primary, capabilities: Object.keys(counts).filter((k) => counts[k] > 0), integrated: breadth > 1, score, tier: score >= 12 ? "A" : score >= 8 ? "B" : "C" };
}
