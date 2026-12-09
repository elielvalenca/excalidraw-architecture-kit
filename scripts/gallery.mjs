// Builds gallery/index.html (a static review page) from a DOM dump of the preview.
// Usage: node scripts/gallery.mjs <dumped-preview.html>
import fs from "node:fs";
const dom = fs.readFileSync(process.argv[2], "utf8");
const VENDOR = JSON.parse(fs.readFileSync("sources/vendor.json", "utf8"));
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const META = {
  "01-components": ["Componentes", "Serviços, borda, segurança e atores. Glifos Lucide em tiles com a paleta nativa."],
  "02-data-messaging": ["Dados e mensageria", "Armazenamento, filas, tópicos, streams e integração."],
  "03-connectors-annotations": ["Conectores e anotações", "Setas com rótulo, limites de rede/conta, passos, notas, legenda e status."],
  "10-aws": ["AWS", `Architecture Icons oficiais (pacote de ${VENDOR.aws.release}), cores e formas sem alteração. Fonte: ${VENDOR.aws.page}`],
  "11-gcp": ["Google Cloud", "Ícones oficiais: os de 2025 onde existem, o conjunto legado para o resto."],
  "20-oss-data": ["Open source: dados", "Marcas do Simple Icons em monocromático, sobre tile neutro."],
  "21-oss-platform": ["Open source: plataforma", "Containers, rede, observabilidade e entrega."],
};

const sections = [];
for (const sec of dom.split("<section>").slice(1)) {
  const key = sec.match(/<h2>([^<\s]+)/)[1];
  const figs = [...sec.matchAll(/<figure>([\s\S]*?)<figcaption>([\s\S]*?)<\/figcaption><\/figure>/g)].map(([, svg, cap]) => ({
    // drop the per-SVG embedded font: the page loads Nunito once
    svg: svg.replace(/<style[^>]*class="style-fonts"[^>]*>[\s\S]*?<\/style>/g, "")
            .replace(/<style>@font-face[\s\S]*?<\/style>/g, "")
            .replace(/<metadata>[\s\S]*?<\/metadata>/g, "")
            .replace(/<!--.*?-->/g, ""),
    name: cap,
  }));
  sections.push({ key, figs });
}
const total = sections.reduce((s, x) => s + x.figs.length, 0);
if (dom.match(/data:font/g) && sections.some((s) => s.figs.some((f) => f.svg.includes("data:font"))))
  throw new Error("embedded fonts still present");

const tpl = fs.readFileSync("gallery/template.html", "utf8");
const body = sections.map(({ key, figs }) => {
  const [title, desc] = META[key];
  const wide = key.startsWith("03");
  return `<section class="lib" id="${key}">
  <header><h2>${title}</h2><p>${desc}</p><span class="count">${figs.length} itens · <code>${key}.excalidrawlib</code></span></header>
  <div class="grid${wide ? " wide" : ""}">${figs.map((f) => `<figure>${f.svg}${f.svg.includes(`>${f.name}</text>`) ? "" : `<figcaption>${f.name}</figcaption>`}</figure>`).join("")}</div>
</section>`;
}).join("\n");
const nav = sections.map(({ key }) => `<a href="#${key}">${META[key][0]}</a>`).join("");
fs.writeFileSync("gallery/index.html", tpl.replace("{{NAV}}", nav).replace("{{BODY}}", body)
  .replaceAll("{{TOTAL}}", String(total)).replaceAll("{{LIBS}}", String(sections.length)));
console.log(`gallery: ${sections.length} libs, ${total} items, ${(fs.statSync("gallery/index.html").size / 1024).toFixed(0)} KB`);
