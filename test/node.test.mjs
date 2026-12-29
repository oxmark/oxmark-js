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
  // Like Comark, a frontmatter that is not a mapping is given as is.
  assert.equal(render("---\n42\n---\n").frontmatter, 42);
  assert.deepEqual(render("---\n- a\n---\n").frontmatter, ["a"]);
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
  assert.match(html, /<svg [^>]*id="oxmark-[0-9a-f]{12}-0"/);
  assert.equal(toHtml(md), html);
  assert.match(toHtml(md, { idPrefix: "post-1" }), /<svg [^>]*id="post-1-0"/);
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

test("applies Shiki transformers to highlighted code blocks", () => {
  const md = "```ts {indent:4}\nconst a = 1 // [!code ++]\nif (a) {\n    b() // [!code word:b]\n}\n```\n";
  const html = toHtml(md, { transformers: ["notation-diff", "notation-highlight-word", "render-indent-guides"] });
  assert.match(html, /class="shiki shiki-themes github-light github-dark has-diff/);
  assert.match(html, /<span class="line diff add">/);
  assert.doesNotMatch(html, /\[!code/);
  assert.match(html, /<span class="indent"> {4}<\/span>/);
  assert.match(html, /class="highlighted-word">b<\/span>/);
  assert.match(
    toHtml("```ts\nx\n```\n", { transformers: ["@shikijs/transformers:render-line-number"] }),
    /<span class="line"><span class="line-number">1<\/span>/,
  );
  // Without a highlighter there is nothing to transform.
  assert.doesNotMatch(toHtml(md, { highlighter: false, transformers: ["notation-diff"] }), /diff/);
  assert.throws(() => toHtml("x", { transformers: ["nope"] }), {
    name: "TypeError",
    message: /Unknown transformer "nope": use "notation-diff"/,
  });
  assert.throws(() => toHtml("x", { transformers: "notation-diff" }), TypeError);
});

test("collects the CSS of style-to-class on the highlighter", () => {
  const highlighter = bundledHighlighter();
  highlighter.clearStyleToClass();
  const html = toHtml("```ts\nlet a\n```\n", { transformers: ["style-to-class"] });
  assert.doesNotMatch(html, /<span style=/);
  const css = highlighter.styleToClassCss();
  for (const [, name] of html.matchAll(/class="(__shiki_[0-9a-z]+)"/g)) {
    assert.match(css, new RegExp(`\\.${name}\\{`));
  }
  highlighter.clearStyleToClass();
  assert.equal(highlighter.styleToClassCss(), "");
});

test("maps each security option to its setting", () => {
  const md = "<img src=x onerror=alert(1)>\n\n<script>alert(1)</script>\n";
  for (const [options, expected] of [
    [{}, '<img src="x">\n\n'],
    [{ rawHtml: "allow" }, '<img src="x">\n\n'],
    [{ html: false }, "&lt;img src=x onerror=alert(1)&gt;\n&lt;script&gt;alert(1)&lt;/script&gt;\n"],
    [{ html: false, rawHtml: "omit" }, "<!-- raw HTML omitted -->\n<!-- raw HTML omitted -->\n"],
    [{ html: false, rawHtml: "allow", sanitize: false }, "<img src=x onerror=alert(1)>\n&lt;script>alert(1)&lt;/script>\n"],
    [{ html: false, rawHtml: "allow", sanitize: false, tagfilter: false }, "<img src=x onerror=alert(1)>\n<script>alert(1)</script>\n"],
    [{ sanitize: false }, '<img src="x" onerror="alert(1)">\n<script>alert(1)</script>\n'],
  ]) {
    assert.equal(toHtml(md, { ...options, highlighter: false }), expected, JSON.stringify(options));
  }
});

test("treats null options as no options", () => {
  assert.equal(toHtml("# A", null), '<h1 id="a">A</h1>\n');
  assert.equal(render("# A", null).html, '<h1 id="a">A</h1>\n');
});

test("rejects Markdown that is not a string", () => {
  for (const markdown of [undefined, null, 5, {}, Buffer.from("# A")]) {
    assert.throws(() => toHtml(markdown), { name: "TypeError", message: "The Markdown must be a string" });
    assert.throws(() => render(markdown), { name: "TypeError", message: "The Markdown must be a string" });
  }
});

test("bounds the time of highlighting hostile code", () => {
  // Without a limit, this C++ line takes 20 seconds and more.
  const start = performance.now();
  assert.match(toHtml(`\`\`\`cpp\n${"enum ".repeat(2000)}\n\`\`\`\n`), /class="shiki/);
  assert.ok(performance.now() - start < 10_000);
  // And this Bash line overflows the stack.
  assert.match(toHtml(`\`\`\`bash\n${"<".repeat(20_000)}\n\`\`\`\n`), /class="shiki/);
});
