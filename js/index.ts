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

/** The highlighters loaded so far, by the URL of their grammar pack. */
const loaded = new Map<string, Promise<Highlighter>>();

/**
 * A highlighter with Shiki's grammars (about 250 languages), fetched from
 * `grammars.bin` next to this file, or from `url`. The pack weighs 1.3 MB;
 * a grammar is decompressed and compiled the first time a document uses it.
 * The highlighter is shared: later calls with the same URL return it
 * without fetching the pack again, so do not `free()` it.
 */
export function loadBundledHighlighter(url?: string | URL): Promise<Highlighter> {
  const href = String(url ?? new URL("./grammars.bin", import.meta.url));
  let highlighter = loaded.get(href);
  if (highlighter === undefined) {
    highlighter = load(href);
    // A failed fetch is not kept, so that a later call can retry.
    highlighter.catch(() => loaded.delete(href));
    loaded.set(href, highlighter);
  }
  return highlighter;
}

async function load(url: string): Promise<Highlighter> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Cannot load the grammars: HTTP ${response.status}`);
  return Highlighter.withBundledGrammars(new Uint8Array(await response.arrayBuffer()));
}
