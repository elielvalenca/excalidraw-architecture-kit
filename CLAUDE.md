# Excalidraw Architecture Kit

Generates design-system-quality Excalidraw libraries (`dist/*.excalidrawlib`): concept tiles, connectors and annotations, official AWS and Google Cloud icons, and monochrome open source logos. The library will be published publicly.

- To add, change or remove items, use the `add-library-item` skill (`.claude/skills/add-library-item/`). Recipes and the review checklist are in `CONTRIBUTING.md`. Standards and licensing are in `README.md`.
- Commands:
  - `npm run build`
  - `npm run shot -- --only=<lib> [--dark] [--size=200]` (PNG in `preview/out/`)
  - `npm run gallery`
- Review page (artifact): slug `f5292541-9fa6-4ebe-9326-413a44da1559`. Republish `gallery/index.html` after changes.
- `dist/` is generated: never edit it by hand. AWS and Google Cloud SVGs are fetched at build time (`scripts/vendor.mjs`, pinned by `sources/vendor.lock.json`): never edit or commit them.
- Talk to the user in Portuguese. Item labels and code are in English.
