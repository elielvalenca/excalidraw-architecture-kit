// Serves the repo root so the preview can fetch Excalidraw's fonts. Usage: npm run preview
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".css": "text/css" };
const root = path.resolve(".");
http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
}).listen(8765, "127.0.0.1", () => console.log("preview: http://127.0.0.1:8765/preview/index.html  (?dark, ?only=10-aws, ?size=256)"));
