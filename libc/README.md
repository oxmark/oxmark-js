# Minimal libc for wasm32-unknown-unknown

Oxlight compiles Oniguruma, which is C, and `wasm32-unknown-unknown` has no
C library. This directory holds the little that Oniguruma needs:

- `include/`: the headers it includes. `scripts/build.mjs` passes them to
  clang with `CFLAGS_wasm32_unknown_unknown=-isystem libc/include`, which
  the `cc` crate reads when oxlight's build script compiles Oniguruma.
- `libc.c`: `strlen`, `strcmp` and friends, a `vsnprintf` with the
  conversions Oniguruma's messages use, and stdio stubs (output is dropped:
  Oniguruma only prints in debug builds). `build.rs` compiles it.
- `src/libc.rs`: `malloc`, `calloc`, `realloc` and `free` on top of Rust's
  allocator, so that C and Rust share one heap.

`memcpy`, `memmove`, `memset` and `memcmp` come from Rust's
`compiler_builtins`.

To check that nothing is missing after an Oniguruma update, build and look
for `undefined symbol` errors from the linker, or list the imports of
`wasm/oxmark_js_bg.wasm`: they must all come from the wasm-bindgen glue
(`./oxmark_js_bg.js`).
