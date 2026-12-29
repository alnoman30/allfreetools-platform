//! Changes the size of a picture.

use fast_image_resize as fir;
use fir::{FilterType, PixelType, ResizeAlg, ResizeOptions, Resizer, images::Image, images::ImageRef};

use crate::{Picture, Result};

fn resizer() -> Resizer {
    #[allow(unused_mut)]
    let mut resizer = Resizer::new();
    #[cfg(target_arch = "wasm32")]
    // Safe: this build only loads where 128-bit SIMD exists.
    unsafe {
        resizer.set_cpu_extensions(fir::CpuExtensions::Simd128);
    }
    resizer
}

/// 8-bit sRGB to 16-bit light, and back. Mixing colors as light keeps small bright
/// details, such as leaves, hair and night lights, as bright as they were.
struct Light {
    to: [u16; 256],
    from: Vec<u8>,
}

impl Light {
    fn new() -> Light {
        let to = std::array::from_fn(|i| {
            let v = i as f32 / 255.0;
            ((if v <= 0.04045 { v / 12.92 } else { ((v + 0.055) / 1.055).powf(2.4) }) * 65535.0).round() as u16
        });
        let from = (0..=65535u32)
            .map(|i| {
                let v = i as f32 / 65535.0;
                ((if v <= 0.0031308 { v * 12.92 } else { 1.055 * v.powf(1.0 / 2.4) - 0.055 }) * 255.0).round() as u8
            })
            .collect();
        Light { to, from }
    }
}

pub fn resize(picture: &Picture, width: u32, height: u32) -> Result<Picture> {
    if width == 0 || height == 0 {
        return Err("The new size is zero.".into());
    }
    if (width, height) == (picture.width, picture.height) {
        return Ok(picture.clone());
    }
    let fail = |e: &dyn std::fmt::Display| format!("resize: {e}");
    let shrinks = (width as u64 * height as u64) * 2 < picture.width as u64 * picture.height as u64;
    let options = ResizeOptions::new().resize_alg(ResizeAlg::Convolution(if shrinks { FilterType::Lanczos3 } else { FilterType::CatmullRom }));
    let c = picture.channels;

    // Shrinking photos happens in linear light. Drawings and text keep their contrast
    // better without it, and so does enlarging.
    if shrinks && !crate::quality::is_graphic(picture) {
        let light = Light::new();
        let kind = if c == 4 { PixelType::U16x4 } else { PixelType::U16x3 };
        let mut wide = Image::new(picture.width, picture.height, kind);
        for (d, (i, &s)) in wide.buffer_mut().as_chunks_mut::<2>().0.iter_mut().zip(picture.data.iter().enumerate()) {
            let v = if c == 4 && i % 4 == 3 { s as u16 * 257 } else { light.to[s as usize] };
            *d = v.to_ne_bytes();
        }
        let mut out = Image::new(width, height, kind);
        resizer().resize(&wide, &mut out, &options).map_err(|e| fail(&e))?;
        let data = out
            .buffer()
            .as_chunks::<2>()
            .0
            .iter()
            .enumerate()
            .map(|(i, b)| {
                let v = u16::from_ne_bytes(*b);
                if c == 4 && i % 4 == 3 { (v / 257) as u8 } else { light.from[v as usize] }
            })
            .collect();
        return Ok(picture.with_pixels(width, height, c, data));
    }

    let kind = if c == 4 { PixelType::U8x4 } else { PixelType::U8x3 };
    let source = ImageRef::new(picture.width, picture.height, &picture.data, kind).map_err(|e| fail(&e))?;
    let mut out = Image::new(width, height, kind);
    resizer().resize(&source, &mut out, &options).map_err(|e| fail(&e))?;
    Ok(picture.with_pixels(width, height, c, out.into_vec()))
}
