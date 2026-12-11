import assert from "node:assert/strict";
import { test } from "node:test";
import { Highlighter, bundledHighlighter, render, toHtml } from "@oxmark/oxmark";

test("renders Comark Markdown", () => {
  assert.equal(
    toHtml("# Hello *world*\n\n::alert{type=\"info\"}\nHi\n::\n"),
    '<h1 id="hello-world">Hello <em>world</em></h1>\n<alert type="info">Hi</alert>\n',
  );
});

test("presets and syntax options", () => {
  assert.equal(toHtml("# A", { preset: "commonmark" }), "<h1>A</h1>\n");
  assert.equal(toHtml("~~x~~", { preset: "commonmark", strikethrough: true }), "<p><del>x</del></p>\n");
  assert.equal(toHtml("# A", { headingIds: undefined, preset: "gfm" }), "<h1>A</h1>\n");
});

test("returns the frontmatter and the headings", () => {
  const page = render("---\ntitle: T\ntags: [a, b]\n---\n# A\n\n## B {#b}\n");
  assert.deepEqual(page.frontmatter, { title: "T", tags: ["a", "b"] });
  assert.deepEqual(page.headings, [
    { level: 1, id: "a", text: "A" },
    { level: 2, id: "b", text: "B" },
  ]);
  assert.equal(render("# A").frontmatter, null);
});

test("sanitizes by default", () => {
  assert.equal(toHtml("[x](javascript:alert(1))"), '<p><a href="">x</a></p>\n');
  assert.match(toHtml("[x](javascript:alert(1))", { dangerousUrls: true }), /javascript:/);
});

test("highlights with the bundled grammars by default", () => {
  const html = toHtml("```rust\nfn main() {}\n```\n");
  assert.match(html, /class="shiki shiki-themes github-light github-dark/);
  assert.match(html, /--shiki-dark:/);
  assert.equal(bundledHighlighter(), bundledHighlighter());
  assert.doesNotMatch(toHtml("```rust\nfn main() {}\n```\n", { highlighter: false }), /shiki/);
});

test("highlights with a highlighter of one's own", () => {
  const highlighter = new Highlighter();
  assert.deepEqual(highlighter.languages, []);
  const grammar = JSON.stringify({
    name: "tiny",
    scopeName: "source.tiny",
    patterns: [{ match: "\\bok\\b", name: "keyword.control.tiny" }],
  });
  assert.deepEqual(highlighter.loadLanguage(grammar), ["tiny"]);
  assert.match(toHtml("```tiny\nok\n```\n", { highlighter }), /<span style="color:#D73A49;--shiki-dark:#F97583">ok<\/span>/);
  assert.doesNotMatch(toHtml("```rust\nfn x\n```\n", { highlighter }), /<span style/);
});

test("renders Mermaid as inline SVG with stable ids", () => {
  const md = "```mermaid\ngraph TD\nA-->B\n```\n";
  const html = toHtml(md);
  assert.match(html, /<svg id="oxmark-[0-9a-f]{12}-0"/);
  assert.equal(toHtml(md), html);
  assert.match(toHtml(md, { idPrefix: "post-1" }), /<svg id="post-1-0"/);
  assert.match(toHtml(md, { mermaid: "component" }), /<mermaid/);
  assert.match(toHtml("```mermaid\ngantt\ndateFormat YYYY-MM-DD\nsection S\nTask :a, 2026-01-01, 3d\n```\n"), /<svg/);
});

test("rejects unknown options and wrong types", () => {
  assert.throws(() => toHtml("x", { bogus: true }), { name: "TypeError", message: /Unknown option "bogus"/ });
  assert.throws(() => toHtml("x", { tables: "yes" }), { name: "TypeError", message: /must be a boolean/ });
  assert.throws(() => toHtml("x", { preset: "nope" }), { name: "TypeError", message: /Unknown preset "nope"/ });
  assert.throws(() => toHtml("x", { idPrefix: "1x" }), TypeError);
  assert.throws(() => toHtml("x", { highlighter: {} }), TypeError);
});
