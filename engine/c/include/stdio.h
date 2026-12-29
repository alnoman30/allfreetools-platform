// Only so that log messages in the C code compile. They go nowhere.
#pragma once
#include <stddef.h>
typedef struct FILE FILE;
#define stderr ((FILE*)0)
#define fprintf(...) ((void)0)
