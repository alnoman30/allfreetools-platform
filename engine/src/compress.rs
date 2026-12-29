//! Finds the settings that give the smallest file at a wanted look, or the best look
//! at a wanted size.

use crate::encode::{self, Keep};
use crate::{Picture, Result, decode, palette, quality, resize};

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Format {
    Jpeg,
    Png,
    Webp,
}

#[derive(Clone, Copy, Debug)]
pub enum Goal {
    /// As small as possible while [`quality::score`] stays at or above this.
    Look(f32),
    /// The best look that fits in this many bytes.
    Bytes(usize),
    /// No change to any pixel (PNG and WebP). JPEG gets its highest useful quality.
    Exact,
}

#[derive(Clone, Copy)]
pub struct Settings {
    pub format: Format,
    pub goal: Goal,
    pub keep: Keep,
    /// Goes behind transparent parts when the format has no transparency.
    pub background: [u8; 3],
}

pub struct Output {
    pub bytes: Vec<u8>,
    pub width: u32,
    pub height: u32,
    /// Quality for JPEG and WebP, number of colors for a reduced PNG, 0 for exact files.
    pub quality: u32,
}

pub fn compress(picture: &Picture, settings: &Settings) -> Result<Output> {
    match settings.goal {
        Goal::Bytes(limit) => fit(picture, settings, limit),
        _ => at_size(picture, settings),
    }
}

fn output(picture: &Picture, bytes: Vec<u8>, quality: u32) -> Output {
    Output { bytes, width: picture.width, height: picture.height, quality }
}

fn at_size(picture: &Picture, s: &Settings) -> Result<Output> {
    match (s.format, s.goal) {
        (Format::Jpeg, goal) => {
            let solid = picture.flatten(s.background);
            let half = half_color(&solid);
            let quality = match goal {
                Goal::Look(target) => {
                    let sample = quality::sample(&solid);
                    // Going above the quality of the source only adds bytes.
                    let top = picture.source.jpeg_quality.unwrap_or(95).clamp(40, 95);
                    lowest(30, top, 80, target, |q| Ok(quality::score(&sample, &again(&encode::jpeg_draft(&sample, q, half)?)?)))?
                }
                _ => picture.source.jpeg_quality.unwrap_or(94).clamp(80, 95),
            };
            Ok(output(picture, encode::jpeg(&solid, quality, half, s.keep)?, quality as u32))
        }
        (Format::Webp, Goal::Look(target)) => {
            if quality::is_graphic(picture) {
                // Flat drawings are often smaller, and always cleaner, without loss.
                let exact = encode::webp_lossless(picture, s.keep)?;
                let lossy = webp_look(picture, target, s.keep)?;
                return Ok(if exact.len() <= lossy.bytes.len() { output(picture, exact, 0) } else { lossy });
            }
            webp_look(picture, target, s.keep)
        }
        (Format::Webp, _) => Ok(output(picture, encode::webp_lossless(picture, s.keep)?, 0)),
        (Format::Png, Goal::Look(target)) => {
            let sample = quality::sample(picture);
            let look = |colors| {
                let seen = palette::reduce(&sample, colors, 1.0).to_rgba();
                quality::score(&sample, &sample.with_pixels(sample.width, sample.height, 4, seen))
            };
            // The step to 256 colors saves the most, so it may cost a little more. A photo
            // that does not survive it stays exact.
            let mut colors = 0;
            for (count, needed) in [(256, target - 14.0), (128, target - 1.0), (64, target - 1.0)] {
                if look(count) < needed {
                    break;
                }
                colors = count;
            }
            if colors == 0 {
                return Ok(output(picture, encode::png(picture, 1, s.keep)?, 0));
            }
            Ok(output(picture, encode::png_palette(picture, colors, 1.0, 1, s.keep)?, colors as u32))
        }
        (Format::Png, _) => Ok(output(picture, encode::png(picture, if picture.data.len() > 24_000_000 { 0 } else { 1 }, s.keep)?, 0)),
    }
}

fn webp_look(picture: &Picture, target: f32, keep: Keep) -> Result<Output> {
    let sample = quality::sample(picture);
    let q = lowest(25, 95, 78, target, |q| Ok(quality::score(&sample, &again(&encode::webp(&sample, q as f32, 2, Keep::default())?)?)))?;
    Ok(output(picture, encode::webp(picture, q as f32, 4, keep)?, q as u32))
}

fn again(bytes: &[u8]) -> Result<Picture> {
    decode::decode(bytes, u64::MAX)
}

/// The lowest quality that reaches the target. The score rises almost in a straight
/// line, so four or five guesses are enough.
fn lowest(low: u8, high: u8, first: u8, target: f32, mut score: impl FnMut(u8) -> Result<f32>) -> Result<u8> {
    let (mut fails, mut passes) = (low as i32 - 1, high as i32);
    let (mut fail_score, mut pass_score) = (None, None);
    let mut q = (first as i32).clamp(low as i32, high as i32);
    for _ in 0..6 {
        let s = score(q as u8)?;
        if s >= target {
            (passes, pass_score) = (q, Some(s));
            if s < target + 0.6 {
                break;
            }
        } else {
            (fails, fail_score) = (q, Some(s));
        }
        if passes - fails <= 1 {
            break;
        }
        let guess = match (fail_score, pass_score) {
            (Some(f), Some(p)) if p > f => fails as f32 + (target - f) / (p - f) * (passes - fails) as f32 + 0.35,
            _ => q as f32 + (target - s) / 0.75,
        };
        q = (guess.round() as i32).clamp(fails + 1, passes - 1);
    }
    Ok(passes as u8)
}

/// Decides whether color can be stored at half size, which saves about a quarter.
/// Photos do not show it. Red text and thin colored lines do.
fn half_color(picture: &Picture) -> bool {
    if picture.source.half_color {
        return true;
    }
    let sample = quality::sample(picture);
    let look = |half| encode::jpeg_draft(&sample, 85, half).and_then(|b| Ok((quality::score(&sample, &again(&b)?), b.len() as f32)));
    let (Ok((full, full_size)), Ok((half, half_size))) = (look(false), look(true)) else { return true };
    // One step of file size (a factor e) is worth about 16 points.
    let drop = full - half;
    drop < 5.0 || drop < 16.0 * (full_size / half_size).ln()
}

/// The best look that fits. Lowers quality first, and size in pixels only when the
/// quality would become poor.
fn fit(picture: &Picture, s: &Settings, limit: usize) -> Result<Output> {
    let mut picture = picture.clone();
    for _ in 0..10 {
        let found = match s.format {
            Format::Jpeg => {
                let solid = picture.flatten(s.background);
                let half = half_color(&solid);
                let top = picture.source.jpeg_quality.unwrap_or(95).clamp(60, 95);
                let draft = |q| encode::jpeg(&solid, q, half, s.keep);
                highest(&quality::sample(&solid), &solid, 42, top, limit, |p, q| encode::jpeg_draft(p, q, half), draft)?
            }
            Format::Webp => highest(
                &quality::sample(&picture),
                &picture,
                35,
                95,
                limit,
                |p, q| encode::webp(p, q as f32, 2, Keep::default()),
                |q| encode::webp(&picture, q as f32, 4, s.keep),
            )?,
            Format::Png => fit_png(&picture, limit, s.keep)?,
        };
        match found {
            Fit::Yes(bytes, q) => return Ok(output(&picture, bytes, q)),
            Fit::No(smallest) => {
                // File size follows the number of pixels, a little less than in step.
                let scale = ((limit as f64 / smallest as f64).powf(0.56) * 0.97).clamp(0.2, 0.92);
                let (w, h) = ((picture.width as f64 * scale).round().max(1.0) as u32, (picture.height as f64 * scale).round().max(1.0) as u32);
                if w.max(h) < 16 {
                    break;
                }
                picture = resize::resize(&picture, w, h)?;
            }
        }
    }
    Err("cannot-fit".into())
}

enum Fit {
    Yes(Vec<u8>, u32),
    /// Even the lowest quality gives this many bytes.
    No(usize),
}

/// The highest quality whose file fits. The first guess comes from a small sample.
fn highest(
    sample: &Picture,
    whole: &Picture,
    low: u8,
    high: u8,
    limit: usize,
    try_sample: impl Fn(&Picture, u8) -> Result<Vec<u8>>,
    write: impl Fn(u8) -> Result<Vec<u8>>,
) -> Result<Fit> {
    let share = whole.data.len() as f64 / sample.data.len() as f64;
    let (mut a, mut b) = (low, high);
    while a < b {
        let middle = (a + b).div_ceil(2);
        if try_sample(sample, middle)?.len() as f64 * share <= limit as f64 { a = middle } else { b = middle - 1 }
    }
    let (mut fits, mut too_big): (Option<(u8, Vec<u8>)>, u8) = (None, high + 1);
    let mut q = a;
    for _ in 0..5 {
        let bytes = write(q)?;
        let ratio = bytes.len() as f64 / limit as f64;
        if ratio <= 1.0 {
            let done = ratio > 0.965 || q + 1 >= too_big;
            fits = Some((q, bytes));
            if done {
                break;
            }
        } else {
            if q == low {
                return Ok(Fit::No(bytes.len()));
            }
            too_big = q;
        }
        // Around 4% of the size per step of quality, more near the top.
        let step = (-(ratio.ln()) / if q > 85 { 0.06 } else { 0.03 }).round() as i32;
        let step = if step == 0 { if ratio > 1.0 { -1 } else { 1 } } else { step };
        let floor = fits.as_ref().map_or(low as i32, |f| f.0 as i32 + 1);
        if floor > too_big as i32 - 1 {
            break;
        }
        q = (q as i32 + step).clamp(floor, too_big as i32 - 1) as u8;
    }
    match fits {
        Some((q, bytes)) => Ok(Fit::Yes(bytes, q as u32)),
        None => {
            let bytes = write(low)?;
            Ok(if bytes.len() <= limit { Fit::Yes(bytes, low as u32) } else { Fit::No(bytes.len()) })
        }
    }
}

fn fit_png(picture: &Picture, limit: usize, keep: Keep) -> Result<Fit> {
    let exact = encode::png(picture, 1, keep)?;
    if exact.len() <= limit {
        return Ok(Fit::Yes(exact, 0));
    }
    let mut smallest = exact.len();
    for (colors, dither) in [(256, 1.0), (128, 1.0), (64, 0.8), (32, 0.6)] {
        let bytes = encode::png_palette(picture, colors, dither, 1, keep)?;
        smallest = bytes.len();
        if smallest <= limit {
            return Ok(Fit::Yes(bytes, colors as u32));
        }
    }
    Ok(Fit::No(smallest))
}
