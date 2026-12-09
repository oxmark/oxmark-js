// Copies the grammar pack and its notice next to the compiled entry points.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync(new URL("../dist/", import.meta.url), { recursive: true });
for (const [from, to] of [
  ["assets/grammars/shiki-grammars.bin", "dist/grammars.bin"],
  ["assets/grammars/shiki-grammars.bin.NOTICE", "dist/grammars.bin.NOTICE"],
]) {
  copyFileSync(new URL(`../${from}`, import.meta.url), new URL(`../${to}`, import.meta.url));
}
