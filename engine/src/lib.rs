//! Image engine for the tools site. Everything works on plain bytes, so the same
//! code runs in a browser (WebAssembly, see `web.rs`) and on a server.

pub mod compress;
pub mod decode;
pub mod encode;
pub mod exif;
pub mod matte;
pub mod palette;
pub mod picture;
pub mod quality;
pub mod resize;

#[cfg(target_arch = "wasm32")]
mod libc;
#[cfg(target_arch = "wasm32")]
mod web;

pub use picture::{Picture, Source};

pub type Result<T> = std::result::Result<T, String>;
