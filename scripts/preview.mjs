// Bundles the preview page with the real Excalidraw renderer and all dist libs.
import fs from "node:fs";
import * as esbuild from "esbuild";
const libsPlugin = {
  name: "libs",
  setup(build) {
    build.onResolve({ filter: /^virtual:libs$/ }, () => ({ path: "libs", namespace: "libs" }));
    build.onLoad({ filter: /.*/, namespace: "libs" }, () => {
      const libs = Object.fromEntries(fs.readdirSync("dist").filter((f) => f.endsWith(".excalidrawlib"))
        .sort().map((f) => [f.replace(".excalidrawlib", ""), JSON.parse(fs.readFileSync(`dist/${f}`, "utf8"))]));
      return { contents: `export default ${JSON.stringify(libs)}`, loader: "js" };
    });
  },
};
await esbuild.build({
  entryPoints: ["preview/main.jsx"], bundle: true, format: "esm", outdir: "preview/out",
  plugins: [libsPlugin], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning",
  loader: { ".woff2": "file" }, jsx: "automatic",
});
fs.cpSync("node_modules/@excalidraw/excalidraw/dist/prod/fonts", "preview/out/fonts", { recursive: true });
console.log("preview built");
