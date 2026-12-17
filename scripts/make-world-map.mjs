// Generates public/media/world-land.svg (equirectangular, viewBox 0 0 360 180) from Natural Earth 110m land
// via the `world-atlas` package (ISC; data public domain). Usage: node scripts/make-world-map.mjs <path-to-node_modules>
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const nm = process.argv[2]; const req = createRequire(path.join(nm, "x.js"));
const { feature } = req("topojson-client");
const topo = JSON.parse(fs.readFileSync(path.join(nm, "world-atlas/land-110m.json"), "utf8"));
const land = feature(topo, topo.objects.land);
const r = (n) => Math.round(n * 10) / 10;
let d = "";
const ring = (pts) => { d += "M" + pts.map(([lng, lat]) => `${r(lng + 180)} ${r(90 - lat)}`).join("L") + "Z"; };
for (const f of land.features) { const g = f.geometry; const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates; polys.forEach((p) => p.forEach(ring)); }
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180"><path d="${d}" fill="currentColor"/></svg>\n`;
fs.writeFileSync("public/media/world-land.svg", svg);
console.log("bytes", svg.length);
