import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Locale } from "./i18n";

const ROOT = path.join(process.cwd(), "content");
const read = <T = any>(file: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));

export type Bi = { ar: string; en: string };
export type Verification = "profile" | "caption" | "inferred" | "conflict";

export type Project = {
  slug: string; title: string; client: string | null; category: string; sector: string; year: number | null;
  location: Bi | null; cover: string; gallery: string[]; featured: boolean; order: number; published: boolean;
  verification: Verification; scope: string[]; challenge: string | null; objectives: string | null;
  approach: string | null; methodology: string | null; outcomes: string | null; video: string | null; sourcePages: number[];
};

export function getProjects(l: Locale): Project[] {
  return fs.readdirSync(path.join(ROOT, "projects"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => read(`projects/${f}`)[l] as Project)
    .filter((p) => p.published)
    .sort((a, b) => a.order - b.order);
}
export const getProject = (l: Locale, slug: string) => getProjects(l).find((p) => p.slug === slug) ?? null;

export const getCompany = (l: Locale) => read("company.json")[l];
export const getValues = (l: Locale) => read("values.json")[l].items as { id: string; name: string; color: string; metrics: [string, string][] }[];
export const getCapabilities = (l: Locale) => read("capabilities.json")[l].items as {
  slug: string; world: string; color: string; scene: string; cover: string; name: string; short: string; kicker: string; intro: string; services: string[]; closing: string;
}[];
export const getEcosystem = (l: Locale) => read("ecosystem.json")[l].items as {
  slug: string; relation: "owned" | "partner"; relationLabel: string; caps: string[]; name: string; role: string; desc: string;
}[];
export const getAssets = (l: Locale) => read("assets.json")[l] as {
  studio: { name: string; desc: string; area: string; specs: string[] };
  units: { id: string; name: string; desc: string; features: string[] }[];
};
export const getAwards = (l: Locale) => read("awards.json")[l].items as { id: string; name: string; detail: string; date: string; verification: Verification }[];
export const getLeaders = (l: Locale) => read("leaders.json")[l].items as { id: string; name: string; title: string; photo: string; bio: string | null; verification: Verification }[];
export const getLocations = () => read("locations.json").items as {
  id: string; lat: number; lng: number; kind: "base" | "project" | "international" | "country"; name: Bi; country: Bi; projects: string[]; event?: Bi; verification: Verification; note?: string;
}[];
export const getCategories = () => read("categories.json").items as { id: string; n: string; name: Bi }[];
export const getSectors = () => read("sectors.json").items as { id: string; name: Bi }[];
export const getWhy = (l: Locale) => read("why.json")[l].items as { title: string; body: string }[];

// ---- Real pixel sizes of local media (content/media-dims.json), for width/height attributes ----
import { mediaDims } from "./dims";
export { mediaDims };
/** A page hero photograph taken from a real project record: picture, alt text and caption all come from the project. */
export function projectHero(slug: string, l: Locale): { image?: { src: string; alt: string; width: number; height: number }; credit?: string } {
  const p = getProjects(l).find((x) => x.slug === slug); if (!p) return {};
  const { width, height } = mediaDims(p.cover); if (!width || !height) return {};
  return { image: { src: p.cover, alt: p.title, width, height }, credit: [p.title, p.year].filter(Boolean).join(" · ") };
}
