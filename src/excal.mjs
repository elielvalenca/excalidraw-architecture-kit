// Excalidraw element factories. Every element is fully specified (no reliance on
// restore defaults) so items render identically in excalidraw.com, Obsidian and
// the npm package.
import fs from "node:fs";
import path from "node:path";
import * as fontkit from "fontkit";

export const FONT = { family: 6 /* Nunito */, size: 16, lineHeight: 1.35 };

const fontDir = "node_modules/@excalidraw/excalidraw/dist/prod/fonts/Nunito/";
const latin = fs.readdirSync(fontDir)
  .map((f) => fontkit.openSync(path.join(fontDir, f)))
  .find((f) => f.hasGlyphForCodePoint(97) && f.hasGlyphForCodePoint(0xe7));

export const measure = (text, size = FONT.size) => {
  const lines = text.split("\n");
  const width = Math.max(...lines.map((l) => (latin.layout(l).advanceWidth / latin.unitsPerEm) * size));
  return { width: Math.ceil(width * 100) / 100, height: lines.length * size * FONT.lineHeight };
};

// --- deterministic ids / seeds ------------------------------------------------
const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
};
const B62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const idFrom = (s) => {
  let h = hash(s), h2 = hash(s + "#"), out = "";
  for (let i = 0; i < 20; i++) { out += B62[(i % 2 ? h : h2) % 62]; h = Math.floor(h / 3) + hash(out); h2 = Math.floor(h2 / 5) + i; }
  return out;
};
// fractional index keys, valid per `fractional-indexing`: a0..az then b00..bzz
const indexKey = (i) => (i < 62 ? "a" + B62[i] : "b" + B62[Math.floor((i - 62) / 62)] + B62[(i - 62) % 62]);

export const round = (n) => Math.round(n * 100) / 100;
const CREATED = Date.UTC(2026, 11, 9);

/** Builds the elements of one library item; call add* methods, then .done(). */
export class ItemBuilder {
  constructor(key) {
    this.key = key;
    this.group = idFrom(key + ":group");
    this.elements = [];
  }
  #base(type, props) {
    const n = this.elements.length;
    const el = {
      id: idFrom(`${this.key}:${n}`),
      type,
      x: 0, y: 0, width: 0, height: 0, angle: 0,
      strokeColor: "#1e1e1e",
      backgroundColor: "transparent",
      fillStyle: "solid",
      strokeWidth: 2,
      strokeStyle: "solid",
      roughness: 0,
      opacity: 100,
      groupIds: [this.group],
      frameId: null,
      index: indexKey(n),
      roundness: null,
      seed: hash(`${this.key}:seed:${n}`) % 2 ** 31,
      version: 1,
      versionNonce: hash(`${this.key}:nonce:${n}`) % 2 ** 31,
      isDeleted: false,
      boundElements: null,
      updated: CREATED,
      link: null,
      locked: false,
      ...props,
    };
    for (const k of ["x", "y", "width", "height"]) el[k] = round(el[k]);
    this.elements.push(el);
    return el;
  }
  rect({ x, y, w, h, radius = null, stroke = "#1e1e1e", fill = "transparent", strokeWidth = 2, strokeStyle = "solid" }) {
    return this.#base("rectangle", {
      x, y, width: w, height: h, strokeColor: stroke, backgroundColor: fill, strokeWidth, strokeStyle,
      roundness: radius ? { type: 3, value: radius } : null,
    });
  }
  ellipse({ x, y, w, h, stroke = "#1e1e1e", fill = "transparent", strokeWidth = 2, strokeStyle = "solid" }) {
    return this.#base("ellipse", { x, y, width: w, height: h, strokeColor: stroke, backgroundColor: fill, strokeWidth, strokeStyle });
  }
  /** Polyline or closed polygon from absolute points. */
  line(points, { closed = false, stroke = "#1e1e1e", fill = "transparent", strokeWidth = 2, strokeStyle = "solid" } = {}) {
    const pts = closed ? [...points, points[0]] : points;
    const [ox, oy] = pts[0];
    const rel = pts.map(([x, y]) => [round(x - ox), round(y - oy)]);
    if (closed) rel[rel.length - 1] = [0, 0];
    const xs = rel.map((p) => p[0]), ys = rel.map((p) => p[1]);
    return this.#base("line", {
      x: ox, y: oy,
      width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys),
      strokeColor: stroke, backgroundColor: fill, strokeWidth, strokeStyle,
      points: rel, lastCommittedPoint: null,
      startBinding: null, endBinding: null, startArrowhead: null, endArrowhead: null,
      polygon: closed,
    });
  }
  arrow(points, { stroke = "#1e1e1e", strokeWidth = 2, strokeStyle = "solid", start = null, end = "arrow" } = {}) {
    const [ox, oy] = points[0];
    const rel = points.map(([x, y]) => [round(x - ox), round(y - oy)]);
    const xs = rel.map((p) => p[0]), ys = rel.map((p) => p[1]);
    return this.#base("arrow", {
      x: ox, y: oy,
      width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys),
      strokeColor: stroke, strokeWidth, strokeStyle, roundness: { type: 2 },
      points: rel, lastCommittedPoint: null,
      startBinding: null, endBinding: null, startArrowhead: start, endArrowhead: end, elbowed: false,
    });
  }
  /** Text anchored by its centre-top (align center) or left-top (align left). */
  text(str, { x, y, size = FONT.size, color = "#1e1e1e", align = "center", family = FONT.family }) {
    const { width, height } = measure(str, size);
    return this.#base("text", {
      x: align === "center" ? x - width / 2 : x, y, width, height,
      strokeColor: color, backgroundColor: "transparent",
      text: str, originalText: str, fontSize: size, fontFamily: family,
      textAlign: align, verticalAlign: "top", containerId: null,
      autoResize: true, lineHeight: FONT.lineHeight,
    });
  }
  /** Text bound inside a container (editable by double-clicking the shape). */
  boundText(container, str, { size = FONT.size, color = "#1e1e1e", pad = 0 } = {}) {
    let { width, height } = measure(str, size);
    width += 2 * pad; // arrow labels: the label box is what masks the line, so pad it
    const t = this.#base("text", {
      x: container.x + (container.width - width) / 2, y: container.y + (container.height - height) / 2,
      width, height, strokeColor: color,
      text: str, originalText: str, fontSize: size, fontFamily: FONT.family,
      textAlign: "center", verticalAlign: "middle", containerId: container.id,
      autoResize: true, lineHeight: FONT.lineHeight,
    });
    container.boundElements = [...(container.boundElements ?? []), { type: "text", id: t.id }];
    return t;
  }
  done(name) {
    return { id: idFrom(this.key + ":item"), status: "published", created: CREATED, name, elements: this.elements };
  }
}

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const repoUrl = (typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url)
  ?.replace(/^git\+/, "").replace(/\.git$/, "");

export const library = (items) => ({
  type: "excalidrawlib",
  version: 2,
  // Set "repository" in package.json once the repo is public; until then use
  // Excalidraw's own default rather than a made-up URL.
  source: repoUrl ?? "https://excalidraw.com",
  libraryItems: items,
});
