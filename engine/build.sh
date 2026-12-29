#!/usr/bin/env bash
# Builds the engine for the browser and puts it where the site loads it from.
# Only needed after changing the Rust code. See README.md for what to install.
set -euo pipefail
cd "$(dirname "$0")"

# The WebP library is C code. These flags give it our small headers and 128-bit SIMD.
export CFLAGS_wasm32_unknown_unknown="-I$PWD/c/include -DEMSCRIPTEN -msimd128 -D__SSE__ -D__SSE2__ -D__SSE3__ -D__SSSE3__ -D__SSE4_1__ -Wno-everything"

flags=(-O3 --enable-simd --enable-bulk-memory --enable-bulk-memory-opt --enable-nontrapping-float-to-int --enable-sign-ext
  --enable-mutable-globals --enable-reference-types --enable-multivalue)

# folder of the crate, its library name, and where the result goes
build() {
  (cd "$1" && cargo build --release --target wasm32-unknown-unknown)
  wasm-bindgen --target web --out-dir "$3" --out-name engine "$1/target/wasm32-unknown-unknown/release/$2.wasm"
  wasm-opt "${flags[@]}" "$3/engine_bg.wasm" -o "$3/engine_bg.wasm"
  ls -l "$3/engine_bg.wasm"
}

build . image_engine ../src/lib/image/engine
build qr qr_engine ../src/lib/qr/engine

# Twice: Chrome, Edge and Firefox can multiply and add in one go, Safari cannot yet.
build upscale upscale_engine ../src/lib/image/upscale
flags+=(--enable-relaxed-simd)
RUSTFLAGS="-C target-feature=+simd128,+relaxed-simd" build upscale upscale_engine ../src/lib/image/upscale/fast
# The code around it is the same for both.
rm ../src/lib/image/upscale/fast/engine{.js,.d.ts,_bg.wasm.d.ts}
