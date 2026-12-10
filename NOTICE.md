# Notices

The `@oxmark/oxmark` package is licensed under the Apache License, Version 2.0 (see
`LICENSE`).

Its WebAssembly module is built from these Rust crates, all Apache-2.0:

- [oxmark](https://github.com/oxmark/oxmark), a port of Comark;
- [oxmaid](https://github.com/oxmark/oxmaid), a port of Mermaid;
- [oxlight](https://github.com/oxmark/oxlight), a port of Shiki, which
  compiles in [Oniguruma](https://github.com/kkos/oniguruma) (BSD-2-Clause).
  Its [NOTICE](https://github.com/oxmark/oxlight/blob/main/NOTICE) holds the
  licenses of the code it ports and of Oniguruma.

The GitHub light and dark themes embedded in the module are under the MIT
licenses listed in `assets/themes/LICENSES.md`.

`dist/grammars.bin` packs Shiki's grammars (`tm-grammars`); each keeps its
upstream license, listed in `dist/grammars.bin.NOTICE`.
