// The package as its users build it: bundled for a Node.js server.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { rm } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { build } from "esbuild";

const run = promisify(execFile);

test("keeps loading the WebAssembly module once bundled", async () => {
  // Next to the entry points, where the bundle finds the .wasm and the grammars.
  const outfile = fileURLToPath(new URL("../dist/bundle.test-output.mjs", import.meta.url));
  try {
    await build({
      stdin: {
        contents: `import { toHtml } from "@oxmark/oxmark";
          console.log(toHtml("# A\\n\\n\`\`\`rust\\nfn main() {}\\n\`\`\`\\n"));`,
        resolveDir: fileURLToPath(new URL(".", import.meta.url)),
      },
      bundle: true,
      platform: "node",
      format: "esm",
      outfile,
    });
    const { stdout } = await run(process.execPath, [outfile]);
    assert.match(stdout, /<h1 id="a">A<\/h1>/);
    assert.match(stdout, /class="shiki/);
  } finally {
    await rm(outfile, { force: true });
  }
});
