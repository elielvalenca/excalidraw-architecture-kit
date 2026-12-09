// Library 03: connectors, boundaries and annotations. Built directly from native
// shapes (arrows with bound labels, dashed frames, pills) so they stay editable.
import fs from "node:fs";
import { ItemBuilder } from "./excal.mjs";
import { strokeIcon } from "./icons.mjs";
import { TONES } from "./catalog.mjs";

const lucide = (n) => fs.readFileSync(`node_modules/lucide-static/icons/${n}.svg`, "utf8");
const INK = "#1e1e1e", MUTED = "#868e96";

/** Arrow with a label bound to it (Excalidraw keeps the label centred and masks the line). */
function arrowItem(key, name, label, { strokeStyle = "solid", strokeWidth = 2, start = null, end = "arrow" }) {
  const b = new ItemBuilder(`notes/${key}`);
  const a = b.arrow([[0, 0], [200, 0]], { strokeStyle, strokeWidth, start, end });
  b.boundText(a, label, { size: 14, color: INK, pad: 8 });
  return b.done(name);
}

/**
 * Arrow with a round glyph badge on its origin end: marks *how* the interaction
 * happens (polling loop, server push) while the line style keeps its legend meaning.
 */
export function badgeArrowItem(key, name, label, glyph, { strokeStyle = "solid", end = "arrow" } = {}) {
  const b = new ItemBuilder(`notes/${key}`);
  const R = 12; // badge radius
  b.ellipse({ x: 0, y: -R, w: 2 * R, h: 2 * R, stroke: INK, fill: "#ffffff", strokeWidth: 1.5 });
  strokeIcon(b, lucide(glyph), { x: R - 7, y: -7, size: 14, color: INK, strokeWidth: 1.5 });
  const a = b.arrow([[2 * R + 4, 0], [2 * R + 204, 0]], { strokeStyle, end });
  b.boundText(a, label, { size: 14, color: INK, pad: 8 });
  return b.done(name);
}

/** Dashed/dotted boundary with an icon + title in the top-left corner. */
function boundaryItem(key, name, glyph, tone, strokeStyle) {
  const t = TONES[tone];
  const b = new ItemBuilder(`notes/${key}`);
  b.rect({ x: 0, y: 0, w: 360, h: 220, radius: 12, stroke: t.stroke, fill: "transparent", strokeStyle });
  strokeIcon(b, lucide(glyph), { x: 14, y: 12, size: 18, color: t.stroke, strokeWidth: 1.5 });
  b.text(name, { x: 40, y: 11, size: 14, color: t.stroke, align: "left" });
  return b.done(`Boundary: ${name}`);
}

function pillItem(key, name, label, tone, glyph = null) {
  const t = TONES[tone];
  const b = new ItemBuilder(`notes/${key}`);
  const r = b.rect({ x: 0, y: 0, w: 0, h: 28, radius: 14, stroke: t.stroke, fill: t.fill, strokeWidth: 1 });
  const tx = glyph ? 30 : 12;
  const txt = b.text(label, { x: tx, y: 5, size: 14, color: t.stroke, align: "left" });
  r.width = Math.ceil(tx + txt.width + 12);
  if (glyph) strokeIcon(b, lucide(glyph), { x: 10, y: 6, size: 16, color: t.stroke, strokeWidth: 1.5 });
  return b.done(name);
}

export function annotations() {
  const items = [
    arrowItem("sync", "Sync call", "request", {}),
    arrowItem("async", "Async message", "message", { strokeStyle: "dashed", end: "triangle" }),
    arrowItem("event", "Event / publish", "event", { strokeStyle: "dotted", end: "triangle" }),
    arrowItem("reqres", "Request / response", "call", { start: "arrow", end: "arrow" }),
    arrowItem("stream", "Data stream", "stream", { strokeWidth: 4, end: "triangle" }),
    badgeArrowItem("polling", "Polling", "poll · 5s", "refresh-cw"),
    badgeArrowItem("sse", "Server-sent events", "SSE", "rss", { strokeStyle: "dotted", end: "triangle" }),
    boundaryItem("account", "Cloud account / project", "cloud", "gray", "solid"),
    boundaryItem("region", "Region", "globe", "blue", "dashed"),
    boundaryItem("vpc", "VPC / network", "network", "orange", "dashed"),
    boundaryItem("subnet", "Subnet", "layout-grid", "orange", "dotted"),
    boundaryItem("namespace", "Cluster / namespace", "boxes", "blue", "dotted"),
    boundaryItem("trust", "Trust zone", "shield", "red", "dashed"),
  ];

  { // numbered step badge
    const b = new ItemBuilder("notes/step");
    const c = b.ellipse({ x: 0, y: 0, w: 28, h: 28, stroke: INK, fill: INK });
    b.boundText(c, "1", { size: 14, color: "#ffffff" });
    items.push(b.done("Step badge"));
  }
  { // sticky note
    const t = { fill: "#fff9db", stroke: "#f08c00" };
    const b = new ItemBuilder("notes/note");
    const r = b.rect({ x: 0, y: 0, w: 200, h: 96, radius: 8, stroke: t.stroke, fill: t.fill, strokeWidth: 1 });
    b.boundText(r, "Note", { size: 14 });
    items.push(b.done("Note"));
  }
  { // diagram header
    const b = new ItemBuilder("notes/header");
    b.text("Diagram title", { x: 0, y: 0, size: 28, align: "left" });
    b.text("Context · owner · last updated", { x: 0, y: 42, size: 14, color: MUTED, align: "left" });
    b.line([[0, 72], [480, 72]], { stroke: "#dee2e6", strokeWidth: 1 });
    items.push(b.done("Diagram header"));
  }
  { // legend
    const b = new ItemBuilder("notes/legend");
    b.rect({ x: 0, y: 0, w: 220, h: 152, radius: 8, stroke: "#ced4da", fill: "#ffffff", strokeWidth: 1 });
    b.text("Legend", { x: 16, y: 12, size: 14, align: "left" });
    const rows = [["Sync call", "solid", "arrow"], ["Async message", "dashed", "triangle"], ["Event", "dotted", "triangle"]];
    rows.forEach(([label, style, end], i) => {
      const y = 56 + i * 32;
      b.arrow([[16, y], [72, y]], { strokeStyle: style, end });
      b.text(label, { x: 88, y: y - 10, size: 14, align: "left" });
    });
    items.push(b.done("Legend"));
  }
  items.push(
    pillItem("ok", "Status: OK", "Healthy", "green", "circle-check"),
    pillItem("warn", "Status: warning", "Degraded", "orange", "triangle-alert"),
    pillItem("error", "Status: error", "Down", "red", "circle-x"),
    pillItem("tag", "Tag", "tag", "gray"),
  );
  return items;
}
