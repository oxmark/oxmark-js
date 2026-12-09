/**
 * Oxmark for Node.js, Deno and Bun: the WebAssembly module is loaded when
 * this module is imported, and code blocks are highlighted with Shiki's
 * grammars by default.
 * @module
 */
import { readFileSync } from "node:fs";
import { initSync, Highlighter } from "../wasm/oxmark_js.js";
import { setDefaultHighlighter } from "./core.js";

export * from "./core.js";

initSync({ module: readFileSync(new URL("../wasm/oxmark_js_bg.wasm", import.meta.url)) });

let bundled: Highlighter | undefined;

/**
 * The highlighter with Shiki's grammars (about 250 languages), shared by the
 * process. The grammar pack is read on the first call; a grammar is
 * decompressed and compiled the first time a document uses it.
 */
export function bundledHighlighter(): Highlighter {
  bundled ??= Highlighter.withBundledGrammars(
    readFileSync(new URL("./grammars.bin", import.meta.url)),
  );
  return bundled;
}

setDefaultHighlighter(bundledHighlighter);

/** Kept for code shared with browsers, where loading is asynchronous. */
export async function init(): Promise<void> {}

/** The same as {@link bundledHighlighter}, for code shared with browsers. */
export async function loadBundledHighlighter(): Promise<Highlighter> {
  return bundledHighlighter();
}
