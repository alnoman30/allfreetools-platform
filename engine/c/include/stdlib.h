// The few C functions the WebP library uses. They are written in Rust, see ../../src/libc.rs.
#pragma once
#include <stddef.h>
void* malloc(size_t);
void* calloc(size_t, size_t);
void free(void*);
void qsort(void*, size_t, size_t, int (*)(const void*, const void*));
_Noreturn void abort(void);
static inline int abs(int x) { return __builtin_abs(x); }
