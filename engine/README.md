# Image engine

Image tool গুলোর আসল কাজ এখানে, Rust-এ। Build করলে WebAssembly হয়, যা visitor-এর নিজের browser-এ চলে। একই code server-এও (native) চালানো যায়।

| Folder | কী করে | Build যায় |
| --- | --- | --- |
| `src/` | ছবি খোলা (JPG, PNG, WebP, HEIC), resize, crop, compress, save, আর background কাটার পর কিনারা ঠিক করা | `src/lib/image/engine` |
| `upscale/` | Image Upscaler-এর neural network | `src/lib/image/upscale` |
| `qr/` | QR code বানানো আর আবার পড়ে দেখা | `src/lib/qr/engine` |

**Site চালাতে বা deploy করতে Rust লাগে না।** Build করা file গুলো project-এর ভেতরেই আছে। Rust code বদলালেই শুধু নিচের কাজগুলো লাগবে।

## Build

যা লাগবে: Rust (1.90 বা তার নতুন), clang, [wasm-bindgen-cli](https://github.com/wasm-bindgen/wasm-bindgen) **0.2.131** আর [binaryen](https://github.com/WebAssembly/binaryen) (`wasm-opt`)।

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.131
./engine/build.sh
```

`wasm-bindgen`-এর version `Cargo.toml`-এর সাথে হুবহু মিলতে হবে।

## Test

```bash
cd engine
cargo test --release
(cd qr && cargo test)
(cd upscale && cargo test --release)
```

## Compress কীভাবে কাজ করে

সব ছবিতে এক quality না দিয়ে, engine প্রতিটা ছবির নমুনা অংশে কয়েকটা setting চেষ্টা করে। আসল ছবির সাথে কতটা মিলছে তার একটা score (০ থেকে ১০০) মাপে, আর score ঠিক রেখে সবচেয়ে ছোট file টা নেয়। Score-এর হিসাব `src/quality.rs`-এ, লক্ষ্যগুলো `src/components/image/settings.tsx`-এর `looks`-এ।

## Neural network দুটো

| File | কোথা থেকে | Licence |
| --- | --- | --- |
| `public/models/upscale-1.bin` | Real-ESRGAN `realesr-general-x4v3` | BSD-3-Clause |
| `public/models/cutout-1/` | IS-Net `isnet-general-use`, weight 8 bit-এ | Code Apache-2.0, **নিচে দেখুন** |

`engine/models.py` দিয়ে এগুলো আবার বানানো যায়।

**Background Remover-এর licence:** IS-Net-এর code Apache-2.0, কিন্তু একে শেখাতে ব্যবহার করা DIS5K ছবিগুলোর শর্তে commercial ব্যবহার নিষেধ, আর তৈরি network-এর জন্য আলাদা করে কিছু লেখা নেই। Commercial launch-এর আগে DIS দলের (github.com/xuebinqin/DIS) লিখিত অনুমতি নিন, আইনজীবীর মত নিন, অথবা network টা বদলান।

## Licence

Crate যোগ বা update করলে `python3 engine/licenses.py` চালান। এটা `public/licenses.txt` নতুন করে লেখে। GPL বা AGPL crate যোগ করবেন না।
