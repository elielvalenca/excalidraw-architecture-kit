// Turn SVG icons into Excalidraw elements on an ItemBuilder.
import { readSvg, shapeToPathData, flattenPath, simplify, resolveFill } from "./svg.mjs";

const isNone = (c) => !c || c === "none" || c === "transparent";

/**
 * Outline icons (Lucide style: stroke only, 24-unit grid). Circles/ellipses/rects
 * become native Excalidraw shapes so they stay perfectly smooth and editable.
 */
export function strokeIcon(b, src, { x, y, size, color = "#1e1e1e", strokeWidth = 2 }) {
  const { viewBox: [vx, vy, vw], shapes } = readSvg(src);
  const s = size / vw;
  const X = (v) => x + (v - vx) * s, Y = (v) => y + (v - vy) * s;
  const opts = { stroke: color, strokeWidth };
  for (const sh of shapes) {
    const a = sh.attrs;
    if (sh.style.transform) throw new Error("transforms not supported in stroke icons");
    if (sh.tag === "circle" || sh.tag === "ellipse") {
      const rx = +(a.rx ?? a.r), ry = +(a.ry ?? a.r);
      b.ellipse({ x: X(+a.cx - rx), y: Y(+a.cy - ry), w: 2 * rx * s, h: 2 * ry * s, ...opts });
    } else if (sh.tag === "rect") {
      const rx = +(a.rx ?? a.ry ?? 0);
      b.rect({ x: X(+(a.x ?? 0)), y: Y(+(a.y ?? 0)), w: +a.width * s, h: +a.height * s, radius: rx ? rx * s : null, ...opts });
    } else {
      for (const sub of flattenPath(shapeToPathData(sh), "", 0.04 / s)) {
        let pts = simplify(sub.points.map(([px, py]) => [X(px), Y(py)]), 0.08);
        if (pts.length === 1) pts = [pts[0], [pts[0][0] + 0.01, pts[0][1]]]; // dots
        b.line(pts, { closed: sub.closed && pts.length > 2, ...opts });
      }
    }
  }
}

/**
 * Filled logos (Simple Icons / AWS). Compound paths are resolved into stacked
 * solid polygons; holes are painted with `backdrop` (the tile colour underneath).
 * A full-size <rect> background in the SVG becomes the native tile rectangle.
 */
export function fillIcon(b, src, { x, y, size, color = null, backdrop = "#ffffff", tol = 0.06 }) {
  const { viewBox: [vx, vy, vw, vh], shapes } = readSvg(src);
  const s = size / vw;
  const toOut = ([px, py]) => [x + (px - vx) * s, y + (py - vy) * s];
  let bg = backdrop;
  for (const sh of shapes) {
    const fill = color ?? sh.style.fill;
    if (isNone(sh.style.fill)) continue;
    const a = sh.attrs;
    if (sh.tag === "rect" && !sh.style.transform && +(a.width) >= vw && +(a.height) >= vh) {
      b.rect({ x, y, w: vw * s, h: vh * s, stroke: "transparent", fill: sh.style.fill, strokeWidth: 1 });
      bg = sh.style.fill;
      continue;
    }
    const contours = flattenPath(shapeToPathData(sh), sh.style.transform, tol / s / 2)
      .map((c) => simplify(c.points.map(toOut), tol))
      .filter((c) => c.length >= 3);
    for (const { pts, filled } of resolveFill(contours, sh.style["fill-rule"])) {
      const c = filled ? fill : bg;
      b.line(pts, { closed: true, stroke: "transparent", fill: c, strokeWidth: 1 });
    }
  }
}
