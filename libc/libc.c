/* The parts of the minimal libc that need C: variadic formatting and the
 * stdio stubs. There is no stdout in the browser, and Oniguruma only prints
 * in debug builds, so output is dropped. */
#include <stdio.h>
#include <string.h>

FILE *const stdout = 0;
FILE *const stderr = 0;

int fprintf(FILE *file, const char *format, ...) { (void)file; (void)format; return 0; }
int fputs(const char *s, FILE *file) { (void)s; (void)file; return 0; }
int fflush(FILE *file) { (void)file; return 0; }

size_t strlen(const char *s) {
  const char *p = s;
  while (*p) p++;
  return (size_t)(p - s);
}

int strcmp(const char *a, const char *b) {
  while (*a && *a == *b) a++, b++;
  return (unsigned char)*a - (unsigned char)*b;
}

int strncmp(const char *a, const char *b, size_t n) {
  for (; n; n--, a++, b++) {
    if (*a != *b || !*a) return (unsigned char)*a - (unsigned char)*b;
  }
  return 0;
}

char *strcpy(char *dest, const char *src) {
  char *d = dest;
  while ((*d++ = *src++)) {}
  return dest;
}

char *strcat(char *dest, const char *src) {
  strcpy(dest + strlen(dest), src);
  return dest;
}

struct out { char *buf; size_t size; size_t len; };

static void put(struct out *o, char c) {
  if (o->len + 1 < o->size) o->buf[o->len] = c;
  o->len++;
}

/* Enough of printf for Oniguruma's messages: %d %i %u %x %X %c %s %p %%,
 * the 0 and - flags, a width, and the l, ll, z length modifiers. */
int vsnprintf(char *buf, size_t size, const char *f, va_list ap) {
  struct out o = { buf, size, 0 };
  for (; *f; f++) {
    if (*f != '%') { put(&o, *f); continue; }
    f++;
    int zero = 0, left = 0, width = 0, longs = 0;
    for (;; f++) {
      if (*f == '0') zero = 1;
      else if (*f == '-') left = 1;
      else break;
    }
    while (*f >= '0' && *f <= '9') width = width * 10 + (*f++ - '0');
    while (*f == 'l' || *f == 'z') { longs++; f++; }
    char tmp[24];
    const char *s = tmp;
    int n = 0, neg = 0;
    unsigned long long v = 0;
    switch (*f) {
      case 'd': case 'i': {
        long long x = longs >= 2 ? va_arg(ap, long long) : longs ? va_arg(ap, long) : va_arg(ap, int);
        if (x < 0) { neg = 1; v = 0ULL - (unsigned long long)x; } else v = (unsigned long long)x;
        goto decimal;
      }
      case 'u':
        v = longs >= 2 ? va_arg(ap, unsigned long long) : longs ? va_arg(ap, unsigned long) : va_arg(ap, unsigned);
      decimal:
        do { tmp[sizeof tmp - 1 - n++] = (char)('0' + v % 10); v /= 10; } while (v);
        if (neg) tmp[sizeof tmp - 1 - n++] = '-';
        s = tmp + sizeof tmp - n;
        break;
      case 'x': case 'X': case 'p': {
        const char *digits = *f == 'X' ? "0123456789ABCDEF" : "0123456789abcdef";
        v = *f == 'p' ? (unsigned long long)(size_t)va_arg(ap, void *)
          : longs >= 2 ? va_arg(ap, unsigned long long) : longs ? va_arg(ap, unsigned long) : va_arg(ap, unsigned);
        do { tmp[sizeof tmp - 1 - n++] = digits[v & 15]; v >>= 4; } while (v);
        s = tmp + sizeof tmp - n;
        break;
      }
      case 'c': tmp[0] = (char)va_arg(ap, int); n = 1; break;
      case 's': s = va_arg(ap, const char *); if (!s) s = "(null)"; n = (int)strlen(s); break;
      case '%': tmp[0] = '%'; n = 1; break;
      case 0: f--; continue;
      default: put(&o, '%'); put(&o, *f); continue;
    }
    int pad = width > n ? width - n : 0;
    if (!left) while (pad-- > 0) put(&o, zero ? '0' : ' ');
    for (int i = 0; i < n; i++) put(&o, s[i]);
    if (left) while (pad-- > 0) put(&o, ' ');
  }
  if (size) buf[o.len < size ? o.len : size - 1] = 0;
  return (int)o.len;
}

int snprintf(char *buf, size_t size, const char *format, ...) {
  va_list ap;
  va_start(ap, format);
  int n = vsnprintf(buf, size, format, ap);
  va_end(ap);
  return n;
}
