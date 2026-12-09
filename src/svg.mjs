// Minimal SVG reader + geometry helpers for turning icons into Excalidraw elements.
// Supports the subset used by Lucide, Simple Icons and the AWS Architecture Icons:
// <g>, <path>, <rect>, <circle>, <ellipse>, <line>, <polyline>, <polygon>,
// inherited fill / stroke / fill-rule / transform (translate, scale, matrix).
import svgpath from "svgpath";

const SKIP = new Set(["title", "desc", "defs", "clipPath", "mask", "metadata", "style"]);
const SHAPES = new Set(["path", "rect", "circle", "ellipse", "line", "polyline", "polygon"]);

const parseAttrs = (s) => {
  const out = {};
  for (const m of s.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) out[m[1]] = m[2];
  return out;
};

/** Parse an SVG string into a flat list of shapes with resolved (inherited) style. */
export function readSvg(src) {
  src = src.replace(/<!--[\s\S]*?-->/g, "").replace(/<\?[\s\S]*?\?>/g, "");
  // class rules from <style> blocks (Illustrator exports: .st1{fill:#4285f4;})
  const classes = {};
  for (const [, css] of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g))
    for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^}]*)\}/g))
      for (const name of sel.split(",").map((x) => x.trim()).filter((x) => x.startsWith(".")))
        classes[name.slice(1)] = { ...classes[name.slice(1)], ...parseDecls(body) };
  const tags = src.matchAll(/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g);
  const stack = [];
  let viewBox = [0, 0, 24, 24];
  let skipDepth = 0;
  const shapes = [];
  for (const [, close, name, rawAttrs, selfClose] of tags) {
    if (close) {
      if (skipDepth) skipDepth--;
      else stack.pop();
      continue;
    }
    if (skipDepth || SKIP.has(name)) {
      if (!selfClose) skipDepth++;
      continue;
    }
    const a = parseAttrs(rawAttrs);
    const parent = stack.at(-1)?.style ?? {
      fill: "#000000", stroke: "none", "fill-rule": "nonzero", "stroke-width": "1", transform: "",
    };
    const style = { ...parent };
    // precedence: presentation attribute < class rule < inline style
    const own = { ...a };
    for (const c of (a.class ?? "").split(/\s+/)) Object.assign(own, classes[c] ?? {});
    Object.assign(own, parseDecls(a.style ?? ""));
    for (const k of ["fill", "stroke", "fill-rule", "stroke-width"]) if (own[k] != null) style[k] = own[k];
    style.transform = [parent.transform, a.transform ?? ""].join(" ").trim();
    if (name === "svg" && a.viewBox) viewBox = a.viewBox.trim().split(/[\s,]+/).map(Number);
    if (SHAPES.has(name)) shapes.push({ tag: name, attrs: a, style });
    if (!selfClose && !SHAPES.has(name)) stack.push({ name, style });
    else if (!selfClose) stack.push({ name, style }); // shapes with children (rare)
  }
  return { viewBox, shapes };
}

function parseDecls(body) {
  const out = {};
  for (const d of body.split(";")) {
    const i = d.indexOf(":");
    if (i > 0) out[d.slice(0, i).trim()] = d.slice(i + 1).trim();
  }
  return out;
}

const num = (v, d = 0) => (v == null ? d : parseFloat(v));

/** Express any basic shape as path data (used for filled logos). */
export function shapeToPathData({ tag, attrs: a }) {
  switch (tag) {
    case "path":
      return a.d;
    case "rect": {
      const x = num(a.x), y = num(a.y), w = num(a.width), h = num(a.height);
      let rx = num(a.rx, num(a.ry)), ry = num(a.ry, rx);
      rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
      if (!rx) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
      return `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
    }
    case "circle":
    case "ellipse": {
      const cx = num(a.cx), cy = num(a.cy);
      const rx = num(a.rx, num(a.r)), ry = num(a.ry, num(a.r));
      return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
    }
    case "line":
      return `M${num(a.x1)} ${num(a.y1)}L${num(a.x2)} ${num(a.y2)}`;
    case "polyline":
    case "polygon":
      return "M" + a.points.trim() + (tag === "polygon" ? "Z" : "");
  }
}

/** Flatten path data into polylines: [{ points: [[x,y]...], closed }] in output space. */
export function flattenPath(d, transform = "", tol = 0.1) {
  const p = svgpath(d).transform(transform || "").abs().unarc().unshort();
  const subpaths = [];
  let cur = null, x = 0, y = 0, sx = 0, sy = 0;
  const push = (px, py) => cur.points.push([px, py]);
  p.iterate((seg) => {
    const [c] = seg;
    switch (c) {
      case "M":
        cur = { points: [], closed: false }; subpaths.push(cur);
        x = sx = seg[1]; y = sy = seg[2]; push(x, y); break;
      case "L": x = seg[1]; y = seg[2]; push(x, y); break;
      case "H": x = seg[1]; push(x, y); break;
      case "V": y = seg[1]; push(x, y); break;
      case "C": bezier([[x, y], [seg[1], seg[2]], [seg[3], seg[4]], [seg[5], seg[6]]], tol, push); x = seg[5]; y = seg[6]; break;
      case "Q": bezier([[x, y], [seg[1], seg[2]], [seg[1], seg[2]], [seg[3], seg[4]]].map((pt, i) =>
          i === 1 ? [x + (2 / 3) * (seg[1] - x), y + (2 / 3) * (seg[2] - y)]
          : i === 2 ? [seg[3] + (2 / 3) * (seg[1] - seg[3]), seg[4] + (2 / 3) * (seg[2] - seg[4])] : pt), tol, push);
        x = seg[3]; y = seg[4]; break;
      case "Z":
        cur.closed = true; x = sx; y = sy;
        // a command after Z without M starts a new subpath at the same start point
        cur = { points: [[sx, sy]], closed: false }; subpaths.push(cur);
        break;
    }
  });
  return subpaths.filter((s) => s.points.length > 1).map((s) => ({ ...s, points: dedupe(s.points, s.closed) }));
}

function bezier(P, tol, push, depth = 0) {
  // flatness: max distance of control points from the chord
  const [p0, p1, p2, p3] = P;
  const d1 = distToSeg(p1, p0, p3), d2 = distToSeg(p2, p0, p3);
  if (depth > 12 || Math.max(d1, d2) <= tol) { push(p3[0], p3[1]); return; }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const a = mid(p0, p1), b = mid(p1, p2), c = mid(p2, p3), ab = mid(a, b), bc = mid(b, c), m = mid(ab, bc);
  bezier([p0, a, ab, m], tol, push, depth + 1);
  bezier([m, bc, c, p3], tol, push, depth + 1);
}

export function distToSeg(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  let t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function dedupe(pts, closed) {
  const out = [];
  for (const p of pts) {
    const q = out.at(-1);
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6) out.push(p);
  }
  if (closed && out.length > 1) {
    const f = out[0], l = out.at(-1);
    if (Math.hypot(f[0] - l[0], f[1] - l[1]) < 1e-6) out.pop();
  }
  return out;
}

/** Ramer–Douglas–Peucker; keeps endpoints. */
export function simplify(pts, tol) {
  if (pts.length < 3 || tol <= 0) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop();
    let max = -1, idx = -1;
    for (let k = i + 1; k < j; k++) {
      const d = distToSeg(pts[k], pts[i], pts[j]);
      if (d > max) { max = d; idx = k; }
    }
    if (max > tol) { keep[idx] = 1; stack.push([i, idx], [idx, j]); }
  }
  return pts.filter((_, k) => keep[k]);
}

export function signedArea(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

/** Winding number of point p against a closed polygon. */
function winding(p, pts) {
  let w = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const isLeft = (b[0] - a[0]) * (p[1] - a[1]) - (p[0] - a[0]) * (b[1] - a[1]);
    if (a[1] <= p[1]) { if (b[1] > p[1] && isLeft > 0) w++; }
    else if (b[1] <= p[1] && isLeft < 0) w--;
  }
  return w;
}

/** A point strictly inside `pts`, very close to its boundary. */
function innerSample(pts) {
  const area = signedArea(pts);
  const sign = area > 0 ? 1 : -1;
  // try the midpoints of the longest edges, nudged inward along the normal
  const edges = pts.map((a, i) => [a, pts[(i + 1) % pts.length]])
    .sort((e, f) => Math.hypot(f[1][0] - f[0][0], f[1][1] - f[0][1]) - Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]));
  for (const [a, b] of edges.slice(0, 8)) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!len) continue;
    const eps = Math.min(0.02, len / 4);
    // y-down coords: for positive area (clockwise on screen) the interior is to the right
    const nx = (-(b[1] - a[1]) / len) * -sign, ny = ((b[0] - a[0]) / len) * -sign;
    const p = [(a[0] + b[0]) / 2 + nx * eps, (a[1] + b[1]) / 2 + ny * eps];
    if (winding(p, pts) !== 0) return p;
    const q = [(a[0] + b[0]) / 2 - nx * eps, (a[1] + b[1]) / 2 - ny * eps];
    if (winding(q, pts) !== 0) return q;
  }
  return pts[0];
}

/**
 * Excalidraw cannot draw a polygon with holes. Resolve a compound filled path into
 * stacked solid polygons: each contour is drawn in z-order (outer first) either in
 * the foreground colour (region just inside it is filled) or the backdrop colour (hole).
 */
export function resolveFill(contours, rule = "nonzero") {
  const items = contours
    .filter((c) => c.length >= 3 && Math.abs(signedArea(c)) > 1e-4)
    .map((pts) => ({ pts, sample: innerSample(pts) }));
  for (const it of items) {
    const w = items.reduce((s, o) => s + winding(it.sample, o.pts), 0);
    it.filled = rule === "evenodd" ? Math.abs(w) % 2 === 1 : w !== 0;
    it.depth = items.reduce((s, o) => s + (o !== it && winding(it.sample, o.pts) !== 0 ? 1 : 0), 0);
  }
  // drop contours whose fill equals what is already beneath them (no visual effect)
  items.sort((a, b) => a.depth - b.depth);
  const kept = [];
  for (const it of items) {
    const parent = [...kept].reverse().find((k) => winding(it.sample, k.pts) !== 0);
    const beneath = parent ? parent.filled : false;
    if (it.filled !== beneath) kept.push(it);
  }
  return kept.map(({ pts, filled }) => ({ pts, filled }));
}
