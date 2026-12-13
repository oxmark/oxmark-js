// Compares the Shiki transformers of oxmark-js with Comark and
// @comark/plugin-shiki on the same document.
import assert from "node:assert/strict";
import { test } from "node:test";
import { toHtml } from "@oxmark/oxmark";
import { createHtmlRenderer } from "@comark/html";
import shiki from "@comark/plugin-shiki";
import ts from "@shikijs/langs/typescript";
import light from "@shikijs/themes/github-light";
import dark from "@shikijs/themes/github-dark";
import * as transformers from "@shikijs/transformers";

const factories = {
  "notation-diff": transformers.transformerNotationDiff,
  "notation-highlight": transformers.transformerNotationHighlight,
  "notation-highlight-word": transformers.transformerNotationWordHighlight,
  "notation-focus": transformers.transformerNotationFocus,
  "notation-error-level": transformers.transformerNotationErrorLevel,
  "render-whitespace": transformers.transformerRenderWhitespace,
  "meta-highlight": transformers.transformerMetaHighlight,
  "meta-word-highlight": transformers.transformerMetaWordHighlight,
  "remove-notation-escape": transformers.transformerRemoveNotationEscape,
};

const markdown = [
  "```ts {2} /odd/",
  "function f() {",
  "  const word = 1 // [!code word:word] [!code focus:2]",
  "  odd(word) // [!code ++]",
  "  ok() // [!code error]",
  "  esc() // [\\!code hl]",
  "}",
  "```",
  "",
].join("\n");

test("matches Comark with the same transformers", async () => {
  const names = Object.keys(factories);
  const comark = createHtmlRenderer({
    plugins: [
      shiki({
        languages: [ts],
        themes: { light, dark },
        transformers: names.map((name) => factories[name]()),
      }),
    ],
  });
  const html = toHtml(markdown, { transformers: names });
  assert.match(html, /highlighted-word/);
  assert.equal(html.trimEnd(), (await comark(markdown)).trimEnd());
});
