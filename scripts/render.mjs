// Renders the libraries with the real Excalidraw renderer in headless Chrome.
//
//   node scripts/render.mjs shot [--only=10-aws] [--dark] [--size=128] [--out=file.png]
//       Screenshot of the preview page (default out: preview/out/shot[-dark].png).
//       --limit=N (first N items per library), --clean (no debug captions), --height=px
//   node scripts/render.mjs gallery
//       Rebuilds gallery/index.html (static review page) from the rendered preview.
//
// Both rebuild dist/ and the preview bundle first, and start/stop their own server.
import { execFileSync, execFile } from "node:child_process";
import { promisify } from "node:util";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [mode = "shot", ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((a) => a.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));

const CHROME = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]
  .find((c) => { try { execFileSync("which", [c], { stdio: "ignore" }); return true; } catch { return false; } });
if (!CHROME) throw new Error("Chrome/Chromium not found in PATH");

execFileSync("node", ["scripts/build.mjs"], { stdio: "inherit" });
execFileSync("node", ["scripts/preview.mjs"], { stdio: "inherit" });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".css": "text/css" };
const root = path.resolve(".");
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/preview/index.html`;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "exlib-chrome-"));
// async on purpose: the static server lives in this process and must keep serving
const chrome = async (args) => (await promisify(execFile)(CHROME, [
  "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
  `--user-data-dir=${profile}`, "--virtual-time-budget=60000", ...args,
], { maxBuffer: 64 * 1024 * 1024, timeout: 180000 })).stdout;

try {
  if (mode === "gallery") {
    const dom = await chrome(["--dump-dom", base]);
    const tmp = path.join(profile, "dom.html");
    fs.writeFileSync(tmp, dom);
    execFileSync("node", ["scripts/gallery.mjs", tmp], { stdio: "inherit" });
  } else {
    const q = new URLSearchParams();
    if (opt.only) q.set("only", opt.only);
    if (opt.dark) q.set("dark", "");
    if (opt.size) q.set("size", opt.size);
    if (opt.limit) q.set("limit", opt.limit);
    if (opt.clean) q.set("clean", "");
    const out = path.resolve(opt.out ?? `preview/out/shot${opt.dark ? "-dark" : ""}.png`);
    const height = opt.height ?? (opt.only ? 1100 : 2800);
    await chrome([`--window-size=1440,${height}`, `--screenshot=${out}`, `${base}?${q}`]);
    console.log(`screenshot: ${out}`);
  }
} finally {
  server.close();
  fs.rmSync(profile, { recursive: true, force: true });
}
