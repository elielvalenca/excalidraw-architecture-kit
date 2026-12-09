// Fetches the official AWS and Google Cloud icon packages and extracts only the
// icons listed in src/catalog.mjs into sources/aws and sources/gcp (git-ignored).
// The repo never stores vendor artwork: it stores where to get it and a sha256 per
// icon (sources/vendor.lock.json), so builds are reproducible and a changed icon is
// a deliberate update.
//
//   node scripts/vendor.mjs            fetch missing icons, verify against the lock
//   node scripts/vendor.mjs --update   accept changed icons (new package release)
//   node scripts/vendor.mjs --check    exit 1 if anything is missing (no network)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { unzipSync } from "fflate";
import { AWS, GCP } from "../src/catalog.mjs";

const VENDORS = JSON.parse(fs.readFileSync("sources/vendor.json", "utf8"));
const LOCK_FILE = "sources/vendor.lock.json";
const CACHE = ".cache/vendor";
const update = process.argv.includes("--update");
const checkOnly = process.argv.includes("--check");

// How each catalog name is found inside the vendor ZIPs (layouts differ per package).
const MATCHERS = {
  // Architecture-Service-Icons_<date>/Arch_<Category>/48/Arch_<Name>_48.svg
  aws: (name) => (p) => /\/48\//.test(p) && p.endsWith(`/Arch_${name}_48.svg`),
  // core: Unique Icons/<Product>/SVG/<Name>-512-color[-rgb].svg · legacy: <name>/<name>.svg
  gcp: (name) => (p) => new RegExp(`/${name}-512-color(-rgb)?\\.svg$`).test(p) || p === `${name}/${name}.svg`,
};
const WANTED = { aws: AWS.map(([f]) => f), gcp: GCP.map(([f]) => f) };

const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const lock = fs.existsSync(LOCK_FILE) ? JSON.parse(fs.readFileSync(LOCK_FILE, "utf8")) : {};

async function zipFiles(url) {
  fs.mkdirSync(CACHE, { recursive: true });
  const file = path.join(CACHE, sha(Buffer.from(url)).slice(0, 16) + ".zip");
  if (!fs.existsSync(file)) {
    console.log(`  downloading ${url}`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`download failed (${res.status}): ${url}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  // only SVGs; skip macOS metadata
  return unzipSync(fs.readFileSync(file), { filter: (f) => f.name.endsWith(".svg") && !f.name.includes("__MACOSX") });
}

let missingTotal = 0;
for (const [vendor, names] of Object.entries(WANTED)) {
  const dir = `sources/${vendor}`;
  fs.mkdirSync(dir, { recursive: true });
  lock[vendor] ??= {};
  const missing = names.filter((n) => !fs.existsSync(`${dir}/${n}.svg`) || (lock[vendor][n] &&
    sha(fs.readFileSync(`${dir}/${n}.svg`)) !== lock[vendor][n]));
  missingTotal += missing.length;
  if (!missing.length || checkOnly) continue;

  console.log(`${VENDORS[vendor].name}: ${missing.length} icon(s) to extract`);
  const found = {};
  for (const url of VENDORS[vendor].packages) {
    const files = await zipFiles(url);
    for (const n of missing) {
      if (found[n]) continue;
      const hit = Object.keys(files).find(MATCHERS[vendor](n));
      if (hit) found[n] = files[hit];
    }
  }
  for (const n of missing) {
    if (!found[n]) throw new Error(`${vendor}: "${n}" not found in the official packages (see sources/vendor.json)`);
    const h = sha(found[n]);
    if (lock[vendor][n] && lock[vendor][n] !== h && !update)
      throw new Error(`${vendor}: "${n}" changed upstream. Review it, then run with --update to accept.`);
    lock[vendor][n] = h;
    fs.writeFileSync(`${dir}/${n}.svg`, found[n]);
  }
}

if (checkOnly) {
  if (missingTotal) { console.error(`${missingTotal} vendor icon(s) missing or modified: run npm run vendor`); process.exit(1); }
} else {
  // drop lock entries no longer in the catalog
  for (const v of Object.keys(WANTED)) for (const n of Object.keys(lock[v])) if (!WANTED[v].includes(n)) delete lock[v][n];
  const sorted = Object.fromEntries(Object.entries(lock).map(([v, m]) => [v, Object.fromEntries(Object.entries(m).sort())]));
  fs.writeFileSync(LOCK_FILE, JSON.stringify(sorted, null, 2) + "\n");
  console.log("vendor icons ok");
}
