import type { Highlighter } from "../wasm/oxmark_js.js";

/** Options of {@link render} and {@link toHtml}. Every option is optional. */
export interface RenderOptions {
  /** The syntax extensions to start from. Defaults to `"comark"`. */
  preset?: "comark" | "gfm" | "commonmark";
  /** Turn one syntax extension on or off, refining the preset. */
  tables?: boolean;
  strikethrough?: boolean;
  tasklists?: boolean;
  autolinks?: boolean;
  headingIds?: boolean;
  nestedHeadingIds?: boolean;
  footnotes?: boolean;
  components?: boolean;
  attributes?: boolean;
  frontmatter?: boolean;
  alerts?: boolean;
  html?: boolean;
  /** The shape of the HTML. Defaults to `"comark"`. */
  style?: "comark" | "commonmark";
  /** Raw HTML when `html` is off. Defaults to `"escape"`. */
  rawHtml?: "escape" | "omit" | "allow";
  /** Drop dangerous attributes and elements. Defaults to `true`. */
  sanitize?: boolean;
  /** Keep `javascript:` and similar URLs. Defaults to `false`. */
  dangerousUrls?: boolean;
  /** Escape the tags that GFM filters when raw HTML is allowed. Defaults to `true`. */
  tagfilter?: boolean;
  /** Render a lone paragraph in a block quote, list item or component without `<p>`. Defaults to `true`. */
  unwrap?: boolean;
  /** Mermaid fences: inline SVG, Comark's `<mermaid>` element, or a code block. Defaults to `"svg"`. */
  mermaid?: "svg" | "component" | "off";
  /** Prefix of the Mermaid SVG ids. Defaults to one derived from the Markdown. */
  idPrefix?: string;
  /**
   * The highlighter of code blocks, or `false` for none. In Node.js it
   * defaults to {@link bundledHighlighter}; in browsers, to none.
   */
  highlighter?: Highlighter | false;
}

/** A top-level heading, for a table of contents. */
export interface Heading {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  id: string | null;
  text: string;
}

/** What {@link render} returns. */
export interface Rendered {
  html: string;
  /** The YAML frontmatter, or `null` when the document has none. */
  frontmatter: Record<string, unknown> | null;
  headings: Heading[];
}
