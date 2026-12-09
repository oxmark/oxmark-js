// Writes the benchmark inputs to bench/fixtures/:
// - readmes.md: the README of every package in node_modules, concatenated;
// - short.md: a short document (rendered 1,000 times per run);
// - code.md: the TypeScript of the typescript package's lib files in fences.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, "bench/fixtures");
mkdirSync(out, { recursive: true });

function packages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory() || entry.name.startsWith(".")) return [];
    const path = join(dir, entry.name);
    return entry.name.startsWith("@") ? packages(path) : [path];
  });
}

const readmes = packages(join(root, "node_modules"))
  .sort()
  .flatMap((dir) =>
    readdirSync(dir)
      .filter((name) => /^readme\.md$/i.test(name))
      .map((name) => readFileSync(join(dir, name), "utf8")),
  );
writeFileSync(join(out, "readmes.md"), readmes.join("\n\n"));

writeFileSync(
  join(out, "short.md"),
  "# Title\n\nSome *emphasis*, **strong** text and a [link](https://example.com).\n\n- one\n- two\n\n> A quote with `code`.\n",
);

const lib = join(root, "node_modules/typescript/lib");
const code = readdirSync(lib)
  .filter((name) => /^lib\.es20\d\d\..*\.d\.ts$/.test(name))
  .sort()
  .map((name) => `## ${name}\n\n\`\`\`ts\n${readFileSync(join(lib, name), "utf8")}\n\`\`\`\n`);
writeFileSync(join(out, "code.md"), code.join("\n"));

for (const name of ["readmes.md", "short.md", "code.md"]) {
  console.log(`${name}: ${(readFileSync(join(out, name)).length / 1024).toFixed(0)} KB`);
}
