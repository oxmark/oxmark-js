<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/oxmark/oxmark-js/main/.github/assets/banner-dark.png">
    <img alt="oxmark" src="https://raw.githubusercontent.com/oxmark/oxmark-js/main/.github/assets/banner-light.png" width="100%">
  </picture>
</h1>

Comark Markdown to HTML for JavaScript and TypeScript, in WebAssembly. The
package compiles [oxmark](https://github.com/oxmark/oxmark) (the parser),
[oxlight](https://github.com/oxmark/oxlight) (Shiki-compatible
highlighting) and [oxmaid](https://github.com/oxmark/oxmaid) (Mermaid
diagrams as SVG) into one module, with typed entry points for Node.js and
browsers.

**Documentation:** [oxmark.cigalis.fr/js](https://oxmark.cigalis.fr/js/)

```sh
npm install @oxmark/oxmark
```

## Usage

In Node.js (and Deno and Bun), the module loads when it is imported, and
code blocks are highlighted with Shiki's grammars out of the box:

```ts
import { render, toHtml } from "@oxmark/oxmark";

toHtml("# Hello *world*");
// <h1 id="hello-world">Hello <em>world</em></h1>

const page = render(markdown, { footnotes: true });
page.html;        // string
page.frontmatter; // the YAML frontmatter as an object, or null
page.headings;    // [{ level: 1, id: "hello-world", text: "Hello world" }, ...]
```

In browsers, call `init()` once first. Bundlers such as Vite and webpack
find the `.wasm` file next to the entry point; pass a URL or the bytes to
load it from elsewhere. Highlighting is opt-in there, because the grammar
pack weighs 1.3 MB:

```ts
import { init, loadBundledHighlighter, toHtml } from "@oxmark/oxmark";

await init();
const highlighter = await loadBundledHighlighter(); // fetches @oxmark/oxmark/grammars.bin
toHtml(markdown, { highlighter });
```

`loadBundledHighlighter()` fetches the pack once: later calls return the
same highlighter. The same code runs in Node.js, where `init()` does nothing
and `loadBundledHighlighter()` returns the shared highlighter.

When you bundle a Node.js server, keep `@oxmark/oxmark` external (esbuild:
`--external:@oxmark/oxmark`): at run time it reads its `.wasm` file and its
grammars from the package's directory, and esbuild and Rollup do not copy them.

### Options

| Option | Values | Default |
| --- | --- | --- |
| `preset` | `"comark"`, `"gfm"`, `"commonmark"`: the syntax extensions to start from | `"comark"` |
| `tables`, `strikethrough`, `tasklists`, `autolinks`, `headingIds`, `nestedHeadingIds`, `footnotes`, `components`, `attributes`, `frontmatter`, `alerts`, `html` | `boolean`: turn one syntax extension on or off | from the preset; `footnotes` and `nestedHeadingIds` are off in `"comark"` |
| `style` | `"comark"` or `"commonmark"` HTML | `"comark"` |
| `rawHtml` | `"escape"`, `"omit"` or `"allow"` raw HTML, when `html` is off | `"escape"` |
| `sanitize`, `tagfilter`, `unwrap` | `boolean` | `true` |
| `dangerousUrls` | `boolean`: keep `javascript:` and similar URLs | `false` |
| `mermaid` | `"svg"` (inline SVG), `"component"` (Comark's `<mermaid>` element) or `"off"` (code block) | `"svg"` |
| `idPrefix` | Prefix of the Mermaid SVG ids, 1 to 64 ASCII letters, digits, `-` or `_`, starting with a letter | derived from the Markdown |
| `highlighter` | a `Highlighter`, or `false` for none | the bundled grammars in Node.js, none in browsers |
| `transformers` | names of `@shikijs/transformers`, see [Transformers](#transformers) | `[]` |

Unknown options and wrong types throw a `TypeError`, so that a typo does not
fall back to a default silently. Only turn off `sanitize`, or turn on
`dangerousUrls` or `rawHtml: "allow"`, for trusted Markdown.

Mermaid SVG ids are derived from the Markdown, so the same document always
renders the same HTML. Pass `idPrefix` when the same document appears twice
on a page.

### Highlighting

Code blocks are highlighted with the GitHub light and dark themes, as
Comark's Shiki plugin does: the HTML carries both, and the dark colors are
CSS variables (`--shiki-dark`). Unknown languages render as plain code
blocks.

- `bundledHighlighter()` (Node.js) and `loadBundledHighlighter(url?)`
  (everywhere) give a highlighter over Shiki's grammars (`tm-grammars`
  1.31.0, about 250 languages and their aliases). A grammar is decompressed
  and compiled the first time a document uses it, then reused.
- `new Highlighter()` starts empty: add TextMate grammars as JSON with
  `highlighter.loadLanguage(json)`, which returns the names the grammar is
  known by. This keeps the download small in a browser that only needs a
  few languages.

A `Highlighter` lives in WebAssembly memory: create it once and reuse it.

### Transformers

`transformers` applies the transformers of `@shikijs/transformers` to
highlighted code blocks, in order, like Comark's `transformers` option. Pass
their names (with or without the `@shikijs/transformers:` prefix):

```js
toHtml(markdown, { transformers: ["notation-diff", "notation-focus", "render-line-number"] });
```

| Name | Effect |
| --- | --- |
| `notation-diff` | `// [!code ++]`, `// [!code --]` |
| `notation-highlight` | `// [!code highlight]`, `// [!code hl:3]` |
| `notation-highlight-word` | `// [!code word:Hello]` |
| `notation-focus` | `// [!code focus]` |
| `notation-error-level` | `// [!code error]`, `warning`, `info` |
| `render-whitespace` | spaces and tabs as `.space` / `.tab` spans |
| `render-indent-guides` | indentation as `.indent` spans (`{indent:4}` in the info string) |
| `render-line-number` | `<span class="line-number">1</span>` in each line |
| `meta-highlight` | `{1,3-5}` in the info string |
| `meta-word-highlight` | `/Hello/` in the info string |
| `remove-comments` | removes comments |
| `remove-line-break` | removes the line breaks, for `.line { display: block }` |
| `remove-notation-escape` | `[\!code ...]` shows as `[!code ...]` |
| `style-to-class` | `__shiki_` classes instead of styles, CSS from `highlighter.styleToClassCss()` |

They run with their default options and the HTML matches Comark with
`@comark/plugin-shiki`, except that `remove-comments` works (Comark leaves
the block unhighlighted because it does not ask Shiki for scopes). Style the
classes as the [Shiki documentation](https://shiki.style/packages/transformers)
shows. `style-to-class` keeps its classes in the highlighter:
`styleToClassCss()` returns the CSS of all the classes made so far, and
`clearStyleToClass()` forgets them. Custom transformers are not supported.

## Performance

On 454 KB of real-world READMEs (those of this package's dependencies),
oxmark renders **9 times faster than Comark** with the same Comark defaults,
and 12 times faster with the GFM preset. A short document renders 7.5 times
faster, and highlighted code **4 times faster than `@comark/plugin-shiki`**.
Median of the runs, Node.js 22, 4 vCPU cloud container, 2026-12-12:

| Input | oxmark, Comark defaults | oxmark, GFM preset | Comark 0.10 (`@comark/html`) |
| --- | ---: | ---: | ---: |
| READMEs, 454 KB | 15.2 ms | 11.4 ms | 136 ms |
| Short document (114 bytes) ×1000 | 7.9 ms | 8.0 ms | 60 ms |

| Input | oxmark, oxlight 0.1 (package 0.1.0) | oxmark, oxlight 0.2 | Comark 0.10 + `@comark/plugin-shiki` |
| --- | ---: | ---: | ---: |
| 290 KB of TypeScript in fences, `github-light` and `github-dark` | 537 ms | 83 ms | 331 ms |

The 0.1.0 package highlights with oxlight 0.1, which runs Oniguruma
compiled to WebAssembly, and is 1.6 times slower than Shiki. This package
now builds on oxlight 0.2, which replaces Oniguruma with
[ferroni](https://crates.io/crates/ferroni), tokenizes once for all themes
and skips the regexes that cannot match a line: highlighting gets 6.5 times
faster, with the same HTML, and 4 times faster than Shiki. The first call
in a process also loads and compiles the grammar: about 330 ms on that file.

Comark renders Mermaid on the client with Mermaid itself; oxmark renders
the SVG during the conversion, without a browser.

### Reproduce

```sh
npm ci && npm run build
node bench/fixtures.mjs                      # writes bench/fixtures/
node bench/run.mjs oxmark bench/fixtures/readmes.md 11
node bench/run.mjs comark bench/fixtures/readmes.md 11
node bench/run.mjs oxmark-hl bench/fixtures/code.md 5
node bench/run.mjs comark-shiki bench/fixtures/code.md 5
```

The engines are `oxmark`, `oxmark-gfm`, `oxmark-hl` (TypeScript
highlighted), `comark` and `comark-shiki`. Alternate the engines over
several rounds: a shared machine varies by ±10%.

## Build from source

You need Rust 1.94 or later with the `wasm32-unknown-unknown` target, the
`wasm-bindgen` CLI at the version of `Cargo.lock`, and Node.js 22 or later.
Everything is Rust: no C compiler is needed.

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version "$(cargo metadata --format-version 1 | jq -r '.packages[] | select(.name == "wasm-bindgen") | .version')"
npm ci
npm run build   # target/ → wasm/ → dist/
npm test
```

## How it fits

The Rust crates are written for Rust, without a binding in mind. This
repository holds the adaptation for JavaScript, as
[oxmark-php-ext](https://github.com/oxmark/oxmark-php-ext) does for PHP:
the options object, the frontmatter and headings, the default highlighter
and the WebAssembly build.

## License

Apache-2.0. The module also contains code under other licenses: see
[`NOTICE.md`](NOTICE.md).

---

Oxmark is maintained by [Cigalis](https://cigalis.fr).
