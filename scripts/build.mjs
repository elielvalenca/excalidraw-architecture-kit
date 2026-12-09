// Generates dist/*.excalidrawlib from src/catalog.mjs.
import fs from "node:fs";
import { execFileSync } from "node:child_process";

// vendor icons are not in the repo: fetch/verify them first (no-op when present and intact)
try { execFileSync("node", ["scripts/vendor.mjs", "--check"], { stdio: "ignore" }); }
catch { execFileSync("node", ["scripts/vendor.mjs"], { stdio: "inherit" }); }
import { ItemBuilder, library, measure } from "../src/excal.mjs";

// Labels wider than this wrap onto two lines, so every item keeps the same footprint
// (the library panel scales wide items down, which made long-named tiles look smaller).
const MAX_LABEL = 104;
const wrap = (label) => {
  if (measure(label).width <= MAX_LABEL) return label;
  const words = label.split(" ");
  let best = label, bestW = Infinity;
  for (let i = 1; i < words.length; i++) {
    const two = words.slice(0, i).join(" ") + "\n" + words.slice(i).join(" ");
    const w = measure(two).width;
    if (w < bestW) { best = two; bestW = w; }
  }
  return best;
};
import { strokeIcon, fillIcon } from "../src/icons.mjs";
import { TONES, COMPONENTS, DATA, AWS, GCP, OSS_DATA, OSS_PLATFORM } from "../src/catalog.mjs";
import { annotations } from "../src/annotations.mjs";

const TILE = 64, GLYPH = 32, RADIUS = 12, LABEL_GAP = 10;

const glyphSrc = (ref) => {
  const [kind, name] = ref.split(":");
  return fs.readFileSync(kind === "lucide"
    ? `node_modules/lucide-static/icons/${name}.svg`
    : `sources/glyphs/${name}.svg`, "utf8");
};

function conceptTile(prefix, [key, label, glyph, tone]) {
  const t = TONES[tone];
  const b = new ItemBuilder(`${prefix}/${key}`);
  b.rect({ x: 0, y: 0, w: TILE, h: TILE, radius: RADIUS, stroke: t.stroke, fill: t.fill });
  const o = (TILE - GLYPH) / 2;
  strokeIcon(b, glyphSrc(glyph), { x: o, y: o, size: GLYPH, color: t.stroke, strokeWidth: 2 });
  b.text(wrap(label), { x: TILE / 2, y: TILE + LABEL_GAP });
  return b.done(label);
}

function awsTile([file, label]) {
  const b = new ItemBuilder(`aws/${file}`);
  fillIcon(b, fs.readFileSync(`sources/aws/${file}.svg`, "utf8"), { x: 0, y: 0, size: TILE });
  b.text(wrap(label), { x: TILE / 2, y: TILE + LABEL_GAP });
  return b.done(`AWS ${label}`);
}

// Third-party marks sit on a neutral white tile; the mark itself is never altered
// (official colours for GCP, Simple Icons' single-colour glyph for OSS).
function brandTile(key, src, label, { mono, size }) {
  const b = new ItemBuilder(key);
  b.rect({ x: 0, y: 0, w: TILE, h: TILE, radius: RADIUS, stroke: "#ced4da", fill: "#ffffff" });
  const o = (TILE - size) / 2;
  fillIcon(b, src, { x: o, y: o, size, color: mono ? "#1e1e1e" : null, backdrop: "#ffffff" });
  b.text(wrap(label), { x: TILE / 2, y: TILE + LABEL_GAP });
  return b.done(label);
}
const gcpTile = ([file, label]) => {
  const src = fs.readFileSync(`sources/gcp/${file}.svg`, "utf8");
  // new 512-grid icons have ~4% padding, the legacy 24-grid ones ~8%
  const item = brandTile(`gcp/${file}`, src, label, { mono: false, size: src.includes('viewBox="0 0 512 512"') ? 40 : 44 });
  item.name = `GCP ${label}`;
  return item;
};
const ossTile = ([slug, label]) =>
  brandTile(`oss/${slug}`, fs.readFileSync(`node_modules/simple-icons/icons/${slug}.svg`, "utf8"), label, { mono: true, size: 36 });

const libs = {
  "01-components": COMPONENTS.map((c) => conceptTile("components", c)),
  "02-data-messaging": DATA.map((c) => conceptTile("data", c)),
  "03-connectors-annotations": annotations(),
  "10-aws": AWS.map(awsTile),
  "11-gcp": GCP.map(gcpTile),
  "20-oss-data": OSS_DATA.map(ossTile),
  "21-oss-platform": OSS_PLATFORM.map(ossTile),
};

// guard rails for new entries: duplicated keys produce duplicated ids, which makes
// Excalidraw silently drop items on import
const all = Object.values(libs).flat();
for (const field of ["id", "name"]) {
  const seen = new Set();
  for (const it of all) {
    if (seen.has(it[field])) throw new Error(`duplicate item ${field}: ${it[field]}`);
    seen.add(it[field]);
  }
}

fs.mkdirSync("dist", { recursive: true });
for (const [name, items] of Object.entries(libs)) {
  fs.writeFileSync(`dist/${name}.excalidrawlib`, JSON.stringify(library(items), null, 1));
  const n = items.reduce((s, i) => s + i.elements.length, 0);
  console.log(`${name}: ${items.length} items, ${n} elements`);
}
