use qrcodegen::{QrCode, QrCodeEcc, QrSegment, Version};
use wasm_bindgen::prelude::*;

/// A square of dots, row by row: 1 is dark. `repair` runs from 0 (7% may be covered)
/// to 3 (30%). A higher level is used when it does not make the code larger.
/// Returns nothing when the text is too long.
#[wasm_bindgen]
pub fn encode(text: &str, repair: u8) -> Option<Vec<u8>> {
    let level = [QrCodeEcc::Low, QrCodeEcc::Medium, QrCodeEcc::Quartile, QrCodeEcc::High][repair.min(3) as usize];
    let segments = QrSegment::make_segments(text);
    let code = QrCode::encode_segments_advanced(&segments, level, Version::MIN, Version::MAX, None, true).ok()?;
    let size = code.size();
    Some((0..size * size).map(|i| code.get_module(i % size, i / size) as u8).collect())
}

/// Reads a painted code back from RGBA pixels. `side` is the width of the picture in
/// pixels and `cells` the width of the code in dots; `edge` dots of paper go around it.
///
/// It measures every dot, so it notices a logo that hides too much, colors that are too
/// close and a light code on dark paper. Nothing comes back when the code would not scan.
#[wasm_bindgen]
pub fn read(rgba: &[u8], side: u32, cells: u32, edge: u32) -> Option<String> {
    let (side, cells, edge) = (side as usize, cells as usize, edge as usize);
    if rgba.len() != side * side * 4 || cells < 21 || side < (cells + 2 * edge) * 3 {
        return None;
    }
    let light = |x: usize, y: usize| {
        let p = &rgba[(y * side + x) * 4..][..4];
        let light = (p[0] as u32 * 77 + p[1] as u32 * 150 + p[2] as u32 * 29) >> 8;
        // See-through parts count as white paper.
        (light * p[3] as u32 + 255 * (255 - p[3] as u32)) / 255
    };
    // The middle half of each dot, which is what a scanner looks at.
    let step = side as f32 / (cells + 2 * edge) as f32;
    let span = |cell: usize| {
        let from = (cell + edge) as f32 + 0.25;
        (from * step) as usize..(((from + 0.5) * step) as usize).max((from * step) as usize + 1)
    };
    let tone = |x: usize, y: usize| {
        let (sum, count) = span(y).flat_map(|py| span(x).map(move |px| (px, py))).fold((0, 0), |(sum, count), (px, py)| (sum + light(px, py), count + 1));
        (sum / count) as i32
    };
    // The corner marks are always there, so they show how dark and how light the code is.
    let average = |dots: [(usize, usize); 4]| dots.iter().map(|&(x, y)| tone(x, y)).sum::<i32>() / 4;
    let dark = average([(3, 3), (cells - 4, 3), (3, cells - 4), (0, 3)]);
    let paper = average([(1, 3), (cells - 2, 3), (3, cells - 2), (7, 3)]);
    if paper - dark < LEAST_CONTRAST {
        return None;
    }
    let grid = rqrr::SimpleGrid::from_func(cells, |x, y| tone(x, y) < (dark + paper) / 2);
    rqrr::Grid::new(grid).decode().ok().map(|(_, text)| text)
}

/// Difference in lightness, out of 255, between the dots and the paper. The QR code
/// standard calls 40% a fair contrast.
const LEAST_CONTRAST: i32 = 102;

#[cfg(test)]
mod tests {
    use super::*;

    fn paint(code: &[u8], scale: usize) -> (Vec<u8>, u32) {
        let size = code.len().isqrt();
        let side = (size + 8) * scale;
        let mut out = vec![255; side * side * 4];
        for y in 0..side {
            for x in 0..side {
                let (mx, my) = ((x / scale).wrapping_sub(4), (y / scale).wrapping_sub(4));
                if mx < size && my < size && code[my * size + mx] == 1 {
                    out[(y * side + x) * 4..][..3].fill(20);
                }
            }
        }
        (out, side as u32)
    }

    #[test]
    fn what_goes_in_comes_out() {
        for text in ["https://example.com", "0123456789", "নমস্কার, héllo 👋", "WIFI:T:WPA;S:Caf\\;e;P:pass\\\\word;;", &"long ".repeat(200)] {
            for repair in 0..4 {
                let (pixels, side) = paint(&encode(text, repair).unwrap(), 4);
                let cells = side / 4 - 8;
                assert_eq!(read(&pixels, side, cells, 4).as_deref(), Some(text), "{repair}");
            }
        }
    }

    #[test]
    fn a_code_that_would_not_scan_is_noticed() {
        let code = encode("https://example.com", 3).unwrap();
        let cells = code.len().isqrt() as u32;
        let (good, side) = paint(&code, 4);
        // Too little contrast, and light on dark.
        let change = |map: fn(u8) -> u8| good.iter().enumerate().map(|(i, &v)| if i % 4 == 3 { v } else { map(v) }).collect::<Vec<_>>();
        assert!(read(&change(|v| 255 - (255 - v) / 4), side, cells, 4).is_none());
        assert!(read(&change(|v| 255 - v), side, cells, 4).is_none());
        // A cover over the middle: a small one is repaired, a large one is not.
        let cover = |part: u32| {
            let mut pixels = good.clone();
            let (from, to) = (side / 2 - side * part / 200, side / 2 + side * part / 200);
            for y in from..to {
                for x in from..to {
                    pixels[((y * side + x) * 4) as usize..][..3].fill(20);
                }
            }
            read(&pixels, side, cells, 4)
        };
        assert!(cover(18).is_some());
        assert!(cover(60).is_none());
    }

    #[test]
    fn too_much_text_is_refused() {
        assert!(encode(&"x".repeat(3000), 0).is_none());
    }
}
