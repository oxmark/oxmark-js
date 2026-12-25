// The types that wasm-bindgen generates use Symbol.dispose.
/// <reference lib="esnext.disposable" preserve="true" />
import {
  Highlighter,
  render as renderPlain,
  toHtml as toHtmlPlain,
} from "../wasm/oxmark_js.js";
import type { RenderOptions, Rendered } from "./types.js";

export { Highlighter };
export type { Heading, RenderOptions, Rendered, TransformerName } from "./types.js";

/** The highlighter used when the options name none. */
let fallback: () => Highlighter | undefined = () => undefined;

/** @internal Sets the highlighter used when the options name none. */
export function setDefaultHighlighter(get: () => Highlighter | undefined): void {
  fallback = get;
}

function split(options: RenderOptions | undefined): [Highlighter | undefined, object | undefined] {
  if (options == null) return [fallback(), undefined];
  const { highlighter, ...rest } = options;
  if (highlighter === false) return [undefined, rest];
  if (highlighter !== undefined && !(highlighter instanceof Highlighter)) {
    throw new TypeError('Option "highlighter" must be a Highlighter or false');
  }
  return [highlighter ?? fallback(), rest];
}

/** The generated glue takes anything, and fails on a non-string with a memory error. */
function checkMarkdown(markdown: unknown): void {
  if (typeof markdown !== "string") throw new TypeError("The Markdown must be a string");
}

/** Renders Markdown to HTML. */
export function toHtml(markdown: string, options?: RenderOptions): string {
  checkMarkdown(markdown);
  const [highlighter, rest] = split(options);
  return highlighter ? highlighter.toHtml(markdown, rest) : toHtmlPlain(markdown, rest);
}

/** Renders Markdown, and returns the HTML with the frontmatter and the headings. */
export function render(markdown: string, options?: RenderOptions): Rendered {
  checkMarkdown(markdown);
  const [highlighter, rest] = split(options);
  const out = (highlighter ? highlighter.render(markdown, rest) : renderPlain(markdown, rest)) as {
    html: string;
    frontmatter: string | null;
    headings: Rendered["headings"];
  };
  return {
    html: out.html,
    frontmatter: out.frontmatter === null ? null : JSON.parse(out.frontmatter),
    headings: out.headings,
  };
}
