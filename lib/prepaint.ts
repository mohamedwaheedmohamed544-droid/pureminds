// Server-safe module (no "use client"): inlined into <head> by the root layout.
export const KEY = "pm-exp-v4";
/** V3 stored "light" (now Editorial) and a dark "editorial" theme (retired → Signature). */
export const LEGACY_KEY = "pm-exp-v3";
/** Runs inline in <head> before first paint: applies theme + intensity classes so there is no flash. Keep in sync with resolve* below. */
export const PREPAINT = `(function(){try{var d=document.documentElement,r=localStorage.getItem('${KEY}'),p=JSON.parse(r||'{}');if(!r){var o=JSON.parse(localStorage.getItem('${LEGACY_KEY}')||'{}');if(o.theme)o.theme=o.theme==='light'?'editorial':o.theme==='editorial'?'signature':o.theme;p=o}var t=p.theme||'signature';
if(t==='system'){t=matchMedia('(prefers-color-scheme: light)').matches?'editorial':'signature'}d.dataset.theme=t;d.dataset.themePref=p.theme||'signature';
var i=p.intensity||'auto',rm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(i==='auto'){i=rm?'essential':'full'}d.dataset.intensity=i;
var seen=sessionStorage.getItem('pm-intro');if(!seen&&i!=='essential'&&!/[?&](nointro|nogl)/.test(location.search))d.classList.add('intro');
}catch(e){document.documentElement.dataset.theme='signature';document.documentElement.dataset.intensity='full'}})();`;

