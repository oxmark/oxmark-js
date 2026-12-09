#ifndef OXMARK_JS_STDIO_H
#define OXMARK_JS_STDIO_H
#include <stddef.h>
#include <stdarg.h>
typedef struct oxmark_js_file FILE;
extern FILE *const stdout;
extern FILE *const stderr;
int snprintf(char *buf, size_t size, const char *format, ...);
int vsnprintf(char *buf, size_t size, const char *format, va_list args);
int fprintf(FILE *file, const char *format, ...);
int fputs(const char *s, FILE *file);
int fflush(FILE *file);
#endif
