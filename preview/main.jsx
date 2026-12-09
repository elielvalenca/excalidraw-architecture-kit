import { exportToSvg, restoreLibraryItems } from "@excalidraw/excalidraw";
import libs from "virtual:libs";

const qs = new URLSearchParams(location.search);
const dark = qs.has("dark");
const only = qs.get("only");
if (qs.get("size")) document.documentElement.style.setProperty("--cell", qs.get("size") + "px");
document.body.classList.toggle("dark", dark);

(async () => {
  const root = document.getElementById("root");
  for (const [name, lib] of Object.entries(libs)) {
    if (only && !name.startsWith(only)) continue;
    const sec = document.createElement("section");
    sec.innerHTML = `<h2>${name} <small>${lib.libraryItems.length} itens</small></h2><div class="grid"></div>`;
    root.append(sec);
    const grid = sec.querySelector(".grid");
    // go through the same restore path Excalidraw uses when importing a library
    const items = restoreLibraryItems(lib.libraryItems, "published");
    for (const item of items) {
      const svg = await exportToSvg({
        elements: item.elements,
        appState: { exportBackground: false, exportWithDarkMode: dark, exportPadding: 8 },
        files: null,
      });
      svg.removeAttribute("width"); svg.removeAttribute("height");
      const cell = document.createElement("figure");
      cell.append(svg);
      cell.insertAdjacentHTML("beforeend", `<figcaption>${item.name ?? ""}</figcaption>`);
      grid.append(cell);
    }
  }
  document.body.dataset.ready = "1";
})().catch((e) => { document.body.innerText = "ERROR " + e.stack; document.body.dataset.ready = "1"; });
