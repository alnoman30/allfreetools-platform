//! Writes JPEG, PNG and WebP files.

use libwebp_sys as webp_sys;
use mozjpeg_rs::{Encoder, Subsampling};
use oxipng::{BitDepth, ColorType, Deflater, FilterStrategy, Options, RawImage, indexset};

use crate::{Picture, Result, palette, picture};

/// What travels along with the pixels. The color profile always does.
#[derive(Clone, Copy, Default)]
pub struct Keep {
    /// Date, camera and location.
    pub exif: bool,
}

/// The picture must not have transparency, see [`Picture::flatten`].
pub fn jpeg(picture: &Picture, quality: u8, half_color: bool, keep: Keep) -> Result<Vec<u8>> {
    jpeg_with(Encoder::default(), picture, quality, half_color, keep)
}

/// Same pixels as [`jpeg`], but written faster and a little larger. For trying out settings.
pub fn jpeg_draft(picture: &Picture, quality: u8, half_color: bool) -> Result<Vec<u8>> {
    jpeg_with(Encoder::baseline_optimized(), picture, quality, half_color, Keep::default())
}

fn jpeg_with(encoder: Encoder, picture: &Picture, quality: u8, half_color: bool, keep: Keep) -> Result<Vec<u8>> {
    if picture.channels != 3 {
        return Err("JPEG has no transparency.".into());
    }
    let fail = |e: mozjpeg_rs::Error| format!("jpeg: {e}");
    let mut encoder = encoder.quality(quality).fast_color(true).subsampling(if half_color { Subsampling::S420 } else { Subsampling::S444 });
    if let Some(exif) = picture.exif.as_ref().filter(|_| keep.exif) {
        encoder = encoder.exif_data(exif.clone());
    }
    if picture.is_gray() {
        let gray: Vec<u8> = picture.data.as_chunks::<3>().0.iter().map(|p| p[0]).collect();
        return encoder.encode_gray(&gray, picture.width, picture.height).map_err(fail);
    }
    if let Some(icc) = &picture.icc {
        encoder = encoder.icc_profile(icc.clone());
    }
    encoder.encode_rgb(&picture.data, picture.width, picture.height).map_err(fail)
}

/// Every pixel stays exactly the same. `effort` runs from 0 (fast) to 2 (small).
pub fn png(picture: &Picture, effort: u8, keep: Keep) -> Result<Vec<u8>> {
    let kind = if picture.channels == 4 { ColorType::RGBA } else { ColorType::RGB { transparent_color: None } };
    png_file(picture, kind, picture.data.clone(), effort, keep)
}

/// At most 256 colors: far smaller, and usually looks the same.
pub fn png_palette(picture: &Picture, colors: usize, dither: f32, effort: u8, keep: Keep) -> Result<Vec<u8>> {
    let indexed = palette::reduce(picture, colors, dither);
    let palette = indexed.palette.iter().map(|&[r, g, b, a]| oxipng::RGBA8::new(r, g, b, a)).collect();
    png_file(picture, ColorType::Indexed { palette }, indexed.pixels, effort, keep)
}

fn png_file(picture: &Picture, kind: ColorType, pixels: Vec<u8>, effort: u8, keep: Keep) -> Result<Vec<u8>> {
    let indexed = matches!(kind, ColorType::Indexed { .. });
    let fail = |e: oxipng::PngError| format!("png: {e}");
    let mut raw = RawImage::new(picture.width, picture.height, kind, BitDepth::Eight, pixels).map_err(fail)?;
    if let Some(icc) = &picture.icc {
        raw.add_icc_profile(icc);
    }
    if let Some(exif) = picture.exif.as_ref().filter(|_| keep.exif) {
        raw.add_png_chunk(*b"eXIf", exif.clone());
    }
    let mut options = Options { optimize_alpha: true, ..Options::default() };
    // Filters help photos. Palette pictures nearly always do best without one.
    (options.filters, options.deflater) = match (indexed, effort) {
        (true, 0) => (indexset! { FilterStrategy::NONE }, Deflater::Libdeflater { compression: 6 }),
        (true, 1) => (indexset! { FilterStrategy::NONE }, Deflater::Libdeflater { compression: 10 }),
        (true, _) => (indexset! { FilterStrategy::NONE, FilterStrategy::Bigrams }, Deflater::Libdeflater { compression: 12 }),
        (false, 0) => (indexset! { FilterStrategy::MinSum }, Deflater::Libdeflater { compression: 2 }),
        (false, 1) => (indexset! { FilterStrategy::Bigrams }, Deflater::Libdeflater { compression: 6 }),
        (false, _) => (indexset! { FilterStrategy::NONE, FilterStrategy::Entropy, FilterStrategy::Bigrams }, Deflater::Libdeflater { compression: 10 }),
    };
    raw.create_optimized_png(&options).map_err(fail)
}

/// `quality` 0 to 100. `method` 0 (fast) to 6 (small).
pub fn webp(picture: &Picture, quality: f32, method: i32, keep: Keep) -> Result<Vec<u8>> {
    webp_file(picture, keep, |config| {
        config.quality = quality;
        config.method = method;
        config.alpha_quality = 90;
        // Keeps thin colored lines and red text from smearing.
        config.use_sharp_yuv = (method >= 4) as i32;
    })
}

pub fn webp_lossless(picture: &Picture, keep: Keep) -> Result<Vec<u8>> {
    webp_file(picture, keep, |config| {
        config.lossless = 1;
        config.quality = 60.0;
        config.method = 3;
    })
}

fn webp_file(picture: &Picture, keep: Keep, set: impl FnOnce(&mut webp_sys::WebPConfig)) -> Result<Vec<u8>> {
    if picture.width.max(picture.height) > 16_383 {
        return Err("webp-size".into());
    }
    let mut config = webp_sys::WebPConfig::new().map_err(|_| "webp: setup")?;
    set(&mut config);
    let mut target = webp_sys::WebPPicture::new().map_err(|_| "webp: setup")?;
    target.width = picture.width as i32;
    target.height = picture.height as i32;
    target.use_argb = 1;
    // Safe: the sizes were checked when the picture was made, and both C objects are
    // freed on every way out.
    let body = unsafe {
        let mut out = std::mem::MaybeUninit::uninit();
        webp_sys::WebPMemoryWriterInit(out.as_mut_ptr());
        let mut out = out.assume_init();
        target.writer = Some(webp_sys::WebPMemoryWrite);
        target.custom_ptr = (&raw mut out).cast();
        let stride = (picture.width as usize * picture.channels) as i32;
        let import = if picture.channels == 4 { webp_sys::WebPPictureImportRGBA } else { webp_sys::WebPPictureImportRGB };
        let done = import(&mut target, picture.data.as_ptr(), stride) != 0 && webp_sys::WebPEncode(&config, &mut target) != 0;
        let body = done.then(|| std::slice::from_raw_parts(out.mem, out.size).to_vec());
        webp_sys::WebPPictureFree(&mut target);
        webp_sys::WebPMemoryWriterClear(&mut out);
        body.ok_or("webp: encoding failed")?
    };
    let exif = picture.exif.as_deref().filter(|_| keep.exif);
    Ok(webp_container(body, picture, picture.icc.as_deref(), exif))
}

/// Adds the color profile and camera data, which need the extended WebP layout.
fn webp_container(body: Vec<u8>, picture: &Picture, icc: Option<&[u8]>, exif: Option<&[u8]>) -> Vec<u8> {
    if icc.is_none() && exif.is_none() {
        return body;
    }
    fn chunk(out: &mut Vec<u8>, name: &[u8], data: &[u8]) {
        out.extend_from_slice(name);
        out.extend_from_slice(&(data.len() as u32).to_le_bytes());
        out.extend_from_slice(data);
        if data.len() % 2 == 1 {
            out.push(0);
        }
    }
    let flags = (icc.is_some() as u8) << 5 | ((picture.channels == 4) as u8) << 4 | (exif.is_some() as u8) << 3;
    let (w, h) = ((picture.width - 1).to_le_bytes(), (picture.height - 1).to_le_bytes());
    let mut out = b"RIFF\0\0\0\0WEBP".to_vec();
    chunk(&mut out, b"VP8X", &[flags, 0, 0, 0, w[0], w[1], w[2], h[0], h[1], h[2]]);
    if let Some(icc) = icc {
        chunk(&mut out, b"ICCP", icc);
    }
    let mut rest = &body[12..];
    while let Some((head, tail)) = rest.split_first_chunk::<8>() {
        let len = u32::from_le_bytes([head[4], head[5], head[6], head[7]]) as usize;
        if &head[..4] != b"VP8X" {
            chunk(&mut out, &head[..4], &tail[..len]);
        }
        rest = tail.get(len + len % 2..).unwrap_or(&[]);
    }
    if let Some(exif) = exif {
        chunk(&mut out, b"EXIF", exif);
    }
    let size = (out.len() - 8) as u32;
    out[4..8].copy_from_slice(&size.to_le_bytes());
    out
}

/// The same file without camera data, location, comments and thumbnails. The picture
/// itself is copied byte for byte. `None` when the format is not JPEG or WebP.
pub fn strip(bytes: &[u8], orientation: u8) -> Option<Vec<u8>> {
    match crate::decode::sniff(bytes)? {
        "jpeg" => strip_jpeg(bytes, orientation),
        "webp" if orientation == 1 => strip_webp(bytes),
        _ => None,
    }
}

fn strip_jpeg(bytes: &[u8], orientation: u8) -> Option<Vec<u8>> {
    let mut out = vec![0xFF, 0xD8];
    if orientation != 1 {
        // The smallest EXIF block there is: only "turn me this way".
        out.extend_from_slice(b"\xFF\xE1\0\x22Exif\0\0MM\0*\0\0\0\x08\0\x01\x01\x12\0\x03\0\0\0\x01\0");
        out.extend_from_slice(&[orientation, 0, 0, 0, 0, 0, 0]);
    }
    let mut at = 2;
    loop {
        let head = bytes.get(at..at + 4)?;
        if head[0] != 0xFF {
            return None;
        }
        if head[1] == 0xFF {
            at += 1;
            continue;
        }
        let end = at + 2 + u16::from_be_bytes([head[2], head[3]]) as usize;
        let segment = bytes.get(at..end)?;
        let keep = match head[1] {
            // Color profile and Adobe color flag matter for how the picture looks.
            0xE2 => segment[4..].starts_with(b"ICC_PROFILE\0"),
            0xEE => segment[4..].starts_with(b"Adobe"),
            0xE0 => segment[4..].starts_with(b"JFIF\0"),
            0xE1..=0xEF | 0xFE => false,
            _ => true,
        };
        if keep {
            out.extend_from_slice(segment);
        }
        at = end;
        if head[1] == 0xDA {
            // Coded pixels run until a marker that is neither padding nor a restart.
            let data = &bytes[at..];
            let mut i = 0;
            while !(data.get(i) == Some(&0xFF) && !matches!(data.get(i + 1), None | Some(0 | 0xFF | 0xD0..=0xD7))) {
                i += 1;
                if i >= data.len() {
                    break;
                }
            }
            out.extend_from_slice(&data[..i.min(data.len())]);
            at += i;
            // Phones append previews and gain maps after the end marker. Leave them out.
            if bytes.get(at + 1).is_none_or(|&m| m == 0xD9) {
                out.extend_from_slice(&[0xFF, 0xD9]);
                return Some(out);
            }
        }
    }
}

fn strip_webp(bytes: &[u8]) -> Option<Vec<u8>> {
    let mut out = bytes.get(..12)?.to_vec();
    let mut rest = &bytes[12..];
    while let Some((head, tail)) = rest.split_first_chunk::<8>() {
        let len = u32::from_le_bytes([head[4], head[5], head[6], head[7]]) as usize;
        let body = tail.get(..len)?;
        if &head[..4] != b"EXIF" && &head[..4] != b"XMP " {
            let start = out.len();
            out.extend_from_slice(head);
            out.extend_from_slice(body);
            if &head[..4] == b"VP8X" {
                out[start + 8] &= !(8 | 4);
            }
            if len % 2 == 1 {
                out.push(0);
            }
        }
        rest = tail.get(len + len % 2..).unwrap_or(&[]);
    }
    let size = (out.len() - 8) as u32;
    out[4..8].copy_from_slice(&size.to_le_bytes());
    Some(out)
}

/// RGB pixels of the picture, dropping transparency without blending.
pub fn solid(picture: &Picture) -> Picture {
    if picture.channels == 3 { picture.clone() } else { picture.with_pixels(picture.width, picture.height, 3, picture::to_rgb(&picture.data)) }
}
