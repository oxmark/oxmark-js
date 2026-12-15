// The browser entry point, loaded in Node.js with the module bytes.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { Highlighter, init, loadBundledHighlighter, render, toHtml } from "../dist/index.js";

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

test("fetches the grammar pack once per URL", async () => {
  const pack = await readFile(new URL("../dist/grammars.bin", import.meta.url));
  const fetched = [];
  const fetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    fetched.push(String(url));
    return String(url).endsWith("/missing.bin")
      ? new Response(null, { status: 404 })
      : new Response(pack);
  };
  try {
    const [a, b] = await Promise.all([loadBundledHighlighter(), loadBundledHighlighter()]);
    assert.equal(a, b);
    assert.equal(await loadBundledHighlighter(), a);
    assert.equal(fetched.length, 1);
    assert.match(toHtml("```rust\nfn main() {}\n```\n", { highlighter: a }), /class="shiki/);
    await assert.rejects(loadBundledHighlighter("https://example.com/missing.bin"), /HTTP 404/);
    await assert.rejects(loadBundledHighlighter("https://example.com/missing.bin"), /HTTP 404/);
    assert.equal(fetched.length, 3);
  } finally {
    globalThis.fetch = fetch;
  }
});
