/* Minimal libc for wasm32-unknown-unknown: just what Oniguruma needs.
 * The functions are defined in src/libc.rs and libc/libc.c. */
#ifndef OXMARK_JS_STDLIB_H
#define OXMARK_JS_STDLIB_H
#include <stddef.h>
void *malloc(size_t size);
void *calloc(size_t count, size_t size);
void *realloc(void *ptr, size_t size);
void free(void *ptr);
void abort(void) __attribute__((noreturn));
#define alloca __builtin_alloca
#endif
