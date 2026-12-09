---
name: add-library-item
description: Add, change or remove items in this repo's Excalidraw libraries (architecture components, data/messaging shapes, connectors/annotations, AWS and Google Cloud icons, open source logos), then render and review them. Use whenever the user asks for a new icon, logo, shape, connector or library category here (e.g. "adiciona Azure Service Bus", "falta um ícone de rate limiter", "atualiza os ícones da AWS"), or to refresh the vendor icon packages.
---

# Add a library item

The library is generated: `src/catalog.mjs` and `src/annotations.mjs` → `npm run build` → `dist/*.excalidrawlib`.
**Read `CONTRIBUTING.md` first.** It holds the recipes, the tone table, the glyph rules and the review checklist. This skill is the order of work and the judgement calls.

## 1. Classify each request

| Request | Goes to | Recipe |
|---|---|---|
| Generic concept (rate limiter, saga, feature flag…) | `COMPONENTS` or `DATA` | CONTRIBUTING §1 |
| AWS service | `AWS` (icon fetched at build) | §2 |
| Google Cloud product | `GCP` (icon fetched at build) | §3 |
| Open source or other brand | `OSS_DATA` / `OSS_PLATFORM` | §4 |
| Arrow, boundary, note, badge, status | `src/annotations.mjs` | §5 |
| Azure or another cloud with no library yet | new library (§6). First ask the user to confirm, and look for the vendor's official icon kit and usage terms |

Before adding, check that the item does not already exist: `grep -n -i "<term>" src/catalog.mjs src/annotations.mjs`.
If the target library would pass 24 items, propose a split instead of growing it.

### Removing or changing an item

Follow CONTRIBUTING §7.

- Removing: delete the entry and any source file or code that only it used (grep first). Then do steps 4–5 below; the screenshot must show the item gone and its neighbours intact.
- Renaming a `key` changes the item's id. Avoid it; change the label instead.

## 2. Find the source

- **Lucide glyph:** `ls node_modules/lucide-static/icons | grep -i <term>`. Look at 2–3 candidates by rendering them, not by name alone. Pick the one that reads at 32 px and matches the weight of its neighbours.
- **Custom glyph:** only if Lucide has nothing fitting. Follow the rules in CONTRIBUTING §1 and copy the structure of `sources/glyphs/queue.svg`.
- **AWS / GCP:** never copy vendor SVGs into the repo. Add the catalog entry and run `npm run build`: `scripts/vendor.mjs` extracts the icon from the official package in `sources/vendor.json` and records its hash in `sources/vendor.lock.json` (commit the lock).
  - To find a name, list the cached ZIPs in `.cache/vendor/` (for example `unzip -l`).
  - If the name is not in the configured packages, do not fetch from elsewhere: tell the user. A new AWS release means updating `sources/vendor.json` (CONTRIBUTING §2).
  - `vendor.mjs` refusing with "changed upstream" is a review point: render it, then `npm run vendor -- --update`.
- **Simple Icons:** `ls node_modules/simple-icons/icons | grep -i <brand>`. If the brand is missing, stop and tell the user. Do not pull the logo from random sites.

## 3. Licence rules (non-negotiable: the library is published)

- Never edit, recolour or redraw AWS or Google Cloud icons, and never commit their SVGs (`sources/aws`, `sources/gcp` are git-ignored on purpose).
- Third-party marks always sit on the neutral tile (`brandTile` / `awsTile`). Never use the concept tile with category colours.
- A new source (another cloud, a brand kit) needs its usage terms recorded in the README "Licenças e marcas" section before you publish.

## 4. Build and look at it

```
npm run build                                          # must pass (duplicate and missing-glyph checks)
npm run shot -- --only=<lib-prefix> --size=200         # → preview/out/shot.png
npm run shot -- --only=<lib-prefix> --size=200 --dark  # → preview/out/shot-dark.png
```

Read both PNGs with the Read tool and check the CONTRIBUTING checklist. Pay particular attention to:

- **Filled logos:** holes must be holes. A solid blob, or a missing part, means the converter missed something (mask, clipPath, stroke, gradient). Inspect the SVG with `node --input-type=module` and `readSvg`/`flattenPath` from `src/svg.mjs`.
  - Fix the converter (`src/svg.mjs`, `src/icons.mjs`), never the vendor SVG.
  - After fixing the converter, re-render *all* logo libraries to catch regressions.
- **Labels:** one line, or a sensible two-line break.
- **Weight:** the new glyph must not look heavier or lighter than its neighbours.

Iterate until it is right. Do not hand the user an unchecked render.

## 5. Gallery and report

1. Run `npm run gallery`, which regenerates `gallery/index.html`.
2. Republish the review page (artifact slug `f5292541-9fa6-4ebe-9326-413a44da1559`):
   - call `get_artifact` for the live version and read mode;
   - then `publish_files` with `as: index.html`, `path: gallery/index.html`, `base_version`, and `shared_live` if it is no longer `owner`.
3. Update the README tables if counts or sources changed.
4. Report to the user, in Portuguese:
   - what was added, changed or removed, and where;
   - any judgement call (glyph choice, legacy vs new GCP icon, a brand left out and why);
   - the gallery link.
