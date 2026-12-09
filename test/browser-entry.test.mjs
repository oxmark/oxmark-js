// The browser entry point, loaded in Node.js with the module bytes.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { Highlighter, init, render, toHtml } from "../dist/index.js";

test("renders once initialized, without highlighting by default", async () => {
  await init(await readFile(new URL("../wasm/oxmark_js_bg.wasm", import.meta.url)));
  assert.equal(toHtml("# A"), '<h1 id="a">A</h1>\n');
  assert.doesNotMatch(toHtml("```rust\nfn main() {}\n```\n"), /shiki/);
  assert.deepEqual(render("# A").headings, [{ level: 1, id: "a", text: "A" }]);
});

test("highlights with the bundled grammars when given", async () => {
  const pack = await readFile(new URL("../dist/grammars.bin", import.meta.url));
  const highlighter = Highlighter.withBundledGrammars(pack);
  assert.match(toHtml("```rust\nfn main() {}\n```\n", { highlighter }), /class="shiki/);
});
