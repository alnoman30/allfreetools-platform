//! What the browser sees. Thin wrappers, no image work of its own.

use wasm_bindgen::prelude::*;

use crate::compress::{self, Format, Goal, Settings};
use crate::encode::Keep;
use crate::{Picture, decode, encode, matte, quality, resize};

#[wasm_bindgen]
pub struct Image(Picture);

/// A finished file.
#[wasm_bindgen]
pub struct Packed {
    bytes: Vec<u8>,
    #[wasm_bindgen(readonly)]
    pub width: u32,
    #[wasm_bindgen(readonly)]
    pub height: u32,
    #[wasm_bindgen(readonly)]
    pub quality: u32,
}

#[wasm_bindgen]
impl Packed {
    /// Hands over the bytes. Call once.
    pub fn take(&mut self) -> Vec<u8> {
        std::mem::take(&mut self.bytes)
    }
}

fn format(name: &str) -> Result<Format, String> {
    match name {
        "jpeg" => Ok(Format::Jpeg),
        "png" => Ok(Format::Png),
        "webp" => Ok(Format::Webp),
        _ => Err(format!("Unknown format {name}")),
    }
}

#[wasm_bindgen]
impl Image {
    /// Fails with "unsupported", "too-large" or "broken: ...".
    pub fn open(bytes: &[u8], max_pixels: f64) -> Result<Image, String> {
        decode::decode(bytes, max_pixels as u64).map(Image)
    }

    /// For pixels that come from somewhere else: the browser, or an earlier step.
    pub fn from_rgba(width: u32, height: u32, data: Vec<u8>, profile: Option<Vec<u8>>) -> Result<Image, String> {
        Picture::new(width, height, 4, data).map(|p| Image(Picture { icc: profile, ..p.drop_solid_alpha() }))
    }
    /// The color profile, to go with `rgba`.
    #[wasm_bindgen(getter)]
    pub fn profile(&self) -> Option<Vec<u8>> {
        self.0.icc.clone()
    }

    #[wasm_bindgen(getter)]
    pub fn width(&self) -> u32 {
        self.0.width
    }
    #[wasm_bindgen(getter)]
    pub fn height(&self) -> u32 {
        self.0.height
    }
    #[wasm_bindgen(getter)]
    pub fn format(&self) -> String {
        self.0.source.format.into()
    }
    #[wasm_bindgen(getter)]
    pub fn orientation(&self) -> u8 {
        self.0.source.orientation
    }
    #[wasm_bindgen(getter)]
    pub fn animated(&self) -> bool {
        self.0.source.animated
    }
    #[wasm_bindgen(getter)]
    pub fn transparent(&self) -> bool {
        self.0.channels == 4
    }
    /// A drawing, logo or screenshot, as opposed to a photo.
    #[wasm_bindgen(getter)]
    pub fn graphic(&self) -> bool {
        quality::is_graphic(&self.0)
    }

    pub fn crop(&self, x: u32, y: u32, width: u32, height: u32) -> Result<Image, String> {
        self.0.crop(x, y, width, height).map(Image)
    }
    /// EXIF numbers: 2 mirrors, 3 turns half way, 4 flips, 6 turns right, 8 turns left.
    pub fn orient(self, orientation: u8) -> Image {
        Image(self.0.orient(orientation))
    }
    pub fn resize(&self, width: u32, height: u32) -> Result<Image, String> {
        resize::resize(&self.0, width, height).map(Image)
    }
    /// Centers the picture on a larger sheet. `color` is 0xRRGGBBAA.
    pub fn pad(&self, width: u32, height: u32, color: u32) -> Result<Image, String> {
        self.0.pad(width, height, color.to_be_bytes()).map(Image)
    }
    pub fn overlay(&mut self, rgba: &[u8], width: u32, height: u32, left: i32, top: i32) -> Result<(), String> {
        self.0.overlay(rgba, width, height, left, top)
    }
    pub fn rgba(&self) -> Vec<u8> {
        self.0.to_rgba()
    }
    /// Puts the picture on a solid color, 0xRRGGBB.
    pub fn flatten(&self, color: u32) -> Image {
        let [_, r, g, b] = color.to_be_bytes();
        Image(self.0.flatten([r, g, b]))
    }
    /// See `Picture::bleed`.
    pub fn bleed(&self) -> Image {
        Image(self.0.bleed())
    }
    /// See `Picture::blend`.
    pub fn blend(&self, other: &Image, amount: f32) -> Result<Image, String> {
        let same = resize::resize(&other.0, self.0.width, self.0.height)?;
        self.0.blend(&same, amount).map(Image)
    }

    /// What the cut-out network wants to see.
    pub fn matte_input(&self) -> Result<Vec<f32>, String> {
        matte::input(&self.0)
    }
    /// The subject alone, from what the network returned. Fails with "no-subject".
    pub fn cut(&self, mask: &[f32]) -> Result<Image, String> {
        matte::cut(&self.0, mask).map(Image)
    }
    /// Corrections painted by hand, see `matte::retouch`.
    pub fn retouch(&self, original: &Image, strokes: &[f32]) -> Result<Image, String> {
        matte::retouch(&self.0, &original.0, strokes).map(Image)
    }
    /// The rectangle around everything that can be seen: x, y, width, height.
    pub fn bounds(&self) -> Vec<u32> {
        matte::bounds(&self.0).to_vec()
    }

    /// `goal`: "look" (value 0 to 100), "bytes" (value in bytes) or "exact".
    pub fn pack(&self, to: &str, goal: &str, value: f64, keep_exif: bool, background: u32) -> Result<Packed, String> {
        let goal = match goal {
            "look" => Goal::Look(value as f32),
            "bytes" => Goal::Bytes(value as usize),
            _ => Goal::Exact,
        };
        let [_, r, g, b] = background.to_be_bytes();
        let settings = Settings { format: format(to)?, goal, keep: Keep { exif: keep_exif }, background: [r, g, b] };
        let out = compress::compress(&self.0, &settings)?;
        Ok(Packed { bytes: out.bytes, width: out.width, height: out.height, quality: out.quality })
    }
}

/// The same file without camera data and location. `undefined` when it cannot be done
/// without encoding the picture again.
#[wasm_bindgen]
pub fn strip(bytes: &[u8], orientation: u8) -> Option<Vec<u8>> {
    encode::strip(bytes, orientation)
}
