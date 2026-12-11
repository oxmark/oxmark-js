// Times one engine on one file: 3 warm-up renders, then the median of N runs.
// Files under 1 KB are rendered 1,000 times per run.
// usage: node bench/run.mjs <engine> <file> [runs]
// engines: oxmark, oxmark-gfm, oxmark-hl (TypeScript highlighted),
//          comark, comark-shiki (TypeScript highlighted)
import { readFileSync } from "node:fs";

const [engine, file, runs = "15"] = process.argv.slice(2);
const md = readFileSync(file, "utf8");
const reps = md.length < 1024 ? 1000 : 1;

async function renderer() {
  if (engine.startsWith("oxmark")) {
    const { toHtml } = await import("@oxmark/oxmark");
    const options = {
      oxmark: { highlighter: false },
      "oxmark-gfm": { preset: "gfm", highlighter: false },
      "oxmark-hl": {},
    }[engine];
    return (text) => toHtml(text, options);
  }
  const { createHtmlRenderer } = await import("@comark/html");
  if (engine === "comark") return createHtmlRenderer({});
  const { default: shiki } = await import("@comark/plugin-shiki");
  const { default: ts } = await import("@shikijs/langs/typescript");
  const { default: light } = await import("@shikijs/themes/github-light");
  const { default: dark } = await import("@shikijs/themes/github-dark");
  return createHtmlRenderer({ plugins: [shiki({ languages: [ts], themes: { light, dark } })] });
}

const render = await renderer();
for (let i = 0; i < 3; i++) await render(md);
const times = [];
for (let i = 0; i < Number(runs); i++) {
  const start = performance.now();
  for (let r = 0; r < reps; r++) await render(md);
  times.push(performance.now() - start);
}
times.sort((a, b) => a - b);
console.log(times[times.length >> 1].toFixed(2));
