import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
const bundle = await build({
  stdin: {
    contents:
      "import {createRoot} from 'react-dom/client';import Dashboard from './app/dashboard';createRoot(document.getElementById('root')).render(<Dashboard demo/>);",
    resolveDir: process.cwd(),
    loader: "tsx",
  },
  bundle: true,
  write: false,
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const css = await postcss([tailwind()]).process(
  await readFile("app/globals.css", "utf8"),
  { from: "app/globals.css" },
);
await mkdir("dist", { recursive: true });
const js = bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
await writeFile(
  "dist/index.html",
  '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Explore Rollcall for students, families and tutoring center teams. Sign in with a sample code."><meta name="theme-color" content="#0c303f"><link rel="icon" href="../favicon.svg"><title>Rollcall | Sign in to Nile Learning Center</title><style>' +
    css.css +
    '</style></head><body><div id="root"></div><footer style="text-align:center;padding:18px;font:12px monospace">CREATED BY ENG. MOHHAMAD ALSHAHAT (2026)</footer><script>' +
    js +
    "</script></body></html>",
);
