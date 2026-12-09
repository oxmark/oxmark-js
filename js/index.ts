/**
 * Oxmark for browsers and bundlers. Call {@link init} once before rendering.
 * @module
 */
import initWasm, { Highlighter, type InitInput } from "../wasm/oxmark_js.js";

export * from "./core.js";

/**
 * Loads the WebAssembly module. By default it is fetched next to this file,
 * which bundlers such as Vite and webpack resolve; pass a URL, a `Response`
 * or the bytes to load it from elsewhere.
 */
export async function init(input?: InitInput | Promise<InitInput>): Promise<void> {
  await initWasm(input === undefined ? undefined : { module_or_path: input });
}

/**
 * A highlighter with Shiki's grammars (about 250 languages), fetched from
 * `grammars.bin` next to this file, or from `url`. The pack weighs 1.3 MB;
 * a grammar is decompressed and compiled the first time a document uses it.
 */
export async function loadBundledHighlighter(url?: string | URL): Promise<Highlighter> {
  const response = await fetch(url ?? new URL("./grammars.bin", import.meta.url));
  if (!response.ok) throw new Error(`Cannot load the grammars: HTTP ${response.status}`);
  return Highlighter.withBundledGrammars(new Uint8Array(await response.arrayBuffer()));
}
