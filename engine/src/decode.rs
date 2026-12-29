//! Opens JPEG, PNG, WebP and HEIC files.

use std::io::Cursor;

use zune_core::{bytestream::ZCursor, colorspace::ColorSpace, options::DecoderOptions};

use crate::{Picture, Result, Source, exif};

/// The format, judged by the first bytes and not by the file name.
pub fn sniff(bytes: &[u8]) -> Option<&'static str> {
    match bytes {
        [0xFF, 0xD8, 0xFF, ..] => Some("jpeg"),
        [0x89, b'P', b'N', b'G', ..] => Some("png"),
        [b'R', b'I', b'F', b'F', _, _, _, _, b'W', b'E', b'B', b'P', ..] => Some("webp"),
        [_, _, _, _, b'f', b't', b'y', b'p', brand @ ..] => {
            let brands = brand.get(..brand.len().min(64))?;
            let is = |list: &[&[u8; 4]]| brands.chunks_exact(4).take(16).any(|b| list.iter().any(|x| b == x.as_slice()));
            (!is(&[b"avif", b"avis"]) && is(&[b"heic", b"heix", b"heim", b"heis", b"hevc", b"mif1", b"msf1"])).then_some("heic")
        }
        _ => None,
    }
}

/// `max_pixels` protects small devices from pictures they cannot hold in memory.
pub fn decode(bytes: &[u8], max_pixels: u64) -> Result<Picture> {
    let mut picture = match sniff(bytes) {
        Some("jpeg") => jpeg(bytes, max_pixels),
        Some("png") => png(bytes, max_pixels),
        Some("webp") => webp(bytes, max_pixels),
        Some("heic") => heic(bytes, max_pixels),
        _ => Err("unsupported".into()),
    }?;
    picture.source.orientation = 1;
    // A gray or CMYK profile does not describe the RGB pixels we now have.
    if picture.icc.as_ref().is_some_and(|icc| icc.get(16..20) != Some(b"RGB ")) {
        picture.icc = None;
    }
    if let Some(tiff) = &mut picture.exif {
        let turn = if picture.source.format == "heic" { 1 } else { exif::orientation(tiff) };
        exif::clear_orientation(tiff);
        picture = picture.orient(turn);
        picture.source.orientation = turn;
    }
    Ok(picture.drop_solid_alpha())
}

fn check(width: usize, height: usize, max_pixels: u64) -> Result<()> {
    if width as u64 * height as u64 > max_pixels { Err("too-large".into()) } else { Ok(()) }
}

fn jpeg(bytes: &[u8], max_pixels: u64) -> Result<Picture> {
    let options = DecoderOptions::default()
        .jpeg_set_out_colorspace(ColorSpace::RGB)
        .set_max_width(65_535)
        .set_max_height(65_535)
        .set_strict_mode(false);
    let mut decoder = zune_jpeg::JpegDecoder::new_with_options(ZCursor::new(bytes), options);
    let broken = |e| format!("broken: {e:?}");
    decoder.decode_headers().map_err(broken)?;
    let info = decoder.info().ok_or("broken")?;
    let (width, height) = (info.width as usize, info.height as usize);
    check(width, height, max_pixels)?;
    let data = decoder.decode().map_err(broken)?;
    let mut picture = Picture::new(width as u32, height as u32, 3, data)?;
    picture.icc = decoder.icc_profile();
    picture.exif = decoder.exif().map(|e| exif::strip_prefix(e).to_vec());
    let (quality, half_color) = jpeg_details(bytes);
    picture.source = Source { format: "jpeg", jpeg_quality: quality, half_color, ..Default::default() };
    Ok(picture)
}

/// Reads the quality (from the brightness table) and the color layout out of the header.
fn jpeg_details(bytes: &[u8]) -> (Option<u8>, bool) {
    let (mut quality, mut half) = (None, false);
    let mut at = 2;
    while let Some(&[0xFF, marker, hi, lo]) = bytes.get(at..at + 4).and_then(|b| b.first_chunk::<4>()) {
        let len = u16::from_be_bytes([hi, lo]) as usize;
        let Some(body) = bytes.get(at + 4..at + 2 + len.max(2)) else { break };
        match marker {
            0xDB if body.first().is_some_and(|t| t & 15 == 0) => {
                let wide = body[0] >> 4 != 0;
                let sum: u32 = (0..64)
                    .map(|i| if wide { body.get(1 + i * 2..3 + i * 2).map_or(0, |b| u16::from_be_bytes([b[0], b[1]]) as u32) } else { body.get(1 + i).map_or(0, |&b| b as u32) })
                    .sum();
                // The standard table sums to 3685 at quality 50.
                let scale = sum as f32 * 100.0 / 3685.0;
                quality = Some(if scale <= 100.0 { (200.0 - scale) / 2.0 } else { 5000.0 / scale }.clamp(1.0, 100.0).round() as u8);
            }
            0xC0..=0xC2 => half = body.get(5) == Some(&3) && body.get(7).is_some_and(|s| s >> 4 == 2 || s & 15 == 2),
            0xDA => break,
            _ => {}
        }
        at += 2 + len;
    }
    (quality, half)
}

fn png(bytes: &[u8], max_pixels: u64) -> Result<Picture> {
    let broken = |e: png::DecodingError| format!("broken: {e}");
    let mut decoder = png::Decoder::new_with_limits(Cursor::new(bytes), png::Limits { bytes: usize::MAX >> 1 });
    decoder.set_transformations(png::Transformations::normalize_to_color8());
    let mut reader = decoder.read_info().map_err(broken)?;
    let info = reader.info();
    let (width, height) = (info.width, info.height);
    check(width as usize, height as usize, max_pixels)?;
    let icc = info.icc_profile.as_ref().map(|p| p.to_vec());
    let animated = info.animation_control.is_some_and(|a| a.num_frames > 1);
    let mut exif = info.exif_metadata.as_ref().map(|e| e.to_vec());
    let mut raw = vec![0; reader.output_buffer_size().ok_or("too-large")?];
    let frame = reader.next_frame(&mut raw).map_err(broken)?;
    raw.truncate(frame.buffer_size());
    if exif.is_none() && reader.finish().is_ok() {
        exif = reader.info().exif_metadata.as_ref().map(|e| e.to_vec());
    }
    let (channels, data) = match frame.color_type {
        png::ColorType::Rgb => (3, raw),
        png::ColorType::Rgba => (4, raw),
        png::ColorType::Grayscale => (3, raw.iter().flat_map(|&g| [g; 3]).collect()),
        png::ColorType::GrayscaleAlpha => (4, raw.as_chunks::<2>().0.iter().flat_map(|&[g, a]| [g, g, g, a]).collect()),
        png::ColorType::Indexed => return Err("broken".into()),
    };
    let mut picture = Picture::new(width, height, channels, data)?;
    picture.icc = icc;
    picture.exif = exif;
    picture.source = Source { format: "png", animated, ..Default::default() };
    Ok(picture)
}

fn webp(bytes: &[u8], max_pixels: u64) -> Result<Picture> {
    let broken = |e: image_webp::DecodingError| format!("broken: {e}");
    let mut decoder = image_webp::WebPDecoder::new(Cursor::new(bytes)).map_err(broken)?;
    let (width, height) = decoder.dimensions();
    check(width as usize, height as usize, max_pixels)?;
    let channels = if decoder.has_alpha() { 4 } else { 3 };
    let mut data = vec![0; decoder.output_buffer_size().ok_or("too-large")?];
    decoder.read_image(&mut data).map_err(broken)?;
    let mut picture = Picture::new(width, height, channels, data)?;
    picture.icc = decoder.icc_profile().ok().flatten();
    picture.exif = decoder.exif_metadata().ok().flatten().map(|e| exif::strip_prefix(&e).to_vec());
    picture.source = Source { format: "webp", half_color: decoder.is_lossy(), animated: decoder.is_animated(), ..Default::default() };
    Ok(picture)
}

fn heic(bytes: &[u8], max_pixels: u64) -> Result<Picture> {
    use heic_rs::{DecodeOptions, PixelLayout, context::Context};
    let broken = |e: heic_rs::Error| format!("broken: {e}");
    let info = heic_rs::probe(bytes).map_err(broken)?;
    check(info.width as usize, info.height as usize, max_pixels)?;
    let layout = if info.has_alpha { PixelLayout::Rgba8 } else { PixelLayout::Rgb8 };
    let image = heic_rs::decode(bytes, &DecodeOptions::default().with_layout(layout)).map_err(broken)?;
    let mut picture = Picture::new(image.width, image.height, if info.has_alpha { 4 } else { 3 }, image.data)?;
    if let Ok(context) = Context::open(bytes)
        && let Some(id) = context.images().first().and_then(|&id| context.image(id).ok())
    {
        picture.icc = context.declared_icc(id).ok().flatten().map(|p| p.to_vec());
        picture.exif = context.exif(id).ok().flatten().map(|e| exif::strip_prefix(e).to_vec());
    }
    picture.source = Source { format: "heic", half_color: true, ..Default::default() };
    Ok(picture)
}
