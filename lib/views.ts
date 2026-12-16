import "server-only";
import type { Locale } from "./i18n";
import { dict } from "./i18n";
import { getCategories, getLocations, getProjects, getSectors } from "./content";

/** View-models shared by pages (keeps page components small). */
export function workExplorerProps(locale: Locale, opts: { featuredOnly?: boolean } = {}) {
  const t = dict[locale];
  const projects = getProjects(locale).filter((p) => !opts.featuredOnly || p.featured)
    .map((p) => ({ slug: p.slug, title: p.title, category: p.category, sector: p.sector, year: p.year, cover: p.cover, alt: p.gallery[0] }));
  return {
    locale, projects,
    categories: getCategories().map((c) => ({ id: c.id, name: c.name[locale] })),
    sectors: getSectors().map((s) => ({ id: s.id, name: s.name[locale] })),
    labels: { all: t.ui.all, category: t.ui.category, sector: t.ui.sector, empty: t.ui.noProjects, count: t.ui.projects },
  };
}

export function globeProps(locale: Locale) {
  const t = dict[locale];
  const projects = getProjects(locale);
  return {
    locale,
    items: getLocations().map((l) => ({
      id: l.id, lat: l.lat, lng: l.lng, kind: l.kind, name: l.name[locale], country: l.country[locale], event: l.event?.[locale],
      projects: l.projects.map((s) => projects.find((p) => p.slug === s)).filter(Boolean).map((p) => ({ slug: p!.slug, title: p!.title })),
      pending: l.verification !== "profile",
    })),
    labels: { list: t.ui.locationsList, none: t.ui.noLocProjects, base: t.ui.base, project: t.ui.projectSite, intl: t.ui.internationalEvent, country: t.ui.country, pending: t.ui.pending, mapAlt: t.ui.mapAlt },
  };
}
