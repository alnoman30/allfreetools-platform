//! Prints our measurements next to SSIMULACRA2, to check and tune `quality.rs`.
//! cargo run --release --example measure -- pictures/*.jpg > table.tsv
use fast_ssim2::{PixelFormat, PixelView, compute_ssimulacra2};
use image_engine::{Picture, decode::decode, encode, palette, quality, resize::resize};

fn ssimulacra2(a: &Picture, b: &Picture) -> f64 {
    let (a, b) = (a.flatten([128; 3]), b.flatten([128; 3]));
    let va = PixelView::new(&a.data, a.width, a.height, a.width as usize * 3, PixelFormat::RGB8_SRGB).unwrap();
    let vb = PixelView::new(&b.data, b.width, b.height, b.width as usize * 3, PixelFormat::RGB8_SRGB).unwrap();
    compute_ssimulacra2(&va, &vb).unwrap()
}

fn main() {
    for path in std::env::args().skip(1) {
        let Ok(picture) = decode(&std::fs::read(&path).unwrap(), 1 << 30) else { continue };
        // Shrinking first removes the traces of earlier compression.
        let picture = if picture.width as u64 * picture.height as u64 > 3_000_000 {
            resize(&picture, picture.width / 2, picture.height / 2).unwrap()
        } else {
            picture
        };
        let s = quality::sample(&picture);
        let solid = s.flatten([255; 3]);
        let row = |kind: &str, q: usize, bytes: usize, a: &Picture, b: &Picture| {
            let f: Vec<String> = quality::features(a, b).iter().map(|v| format!("{v:.6}")).collect();
            println!("{path}\t{kind}\t{q}\t{bytes}\t{:.4}\t{}", ssimulacra2(a, b), f.join("\t"));
        };
        for q in [30, 45, 55, 62, 68, 73, 78, 82, 86, 90, 94] {
            for (half, kind) in [(true, "jpeg420"), (false, "jpeg444")] {
                let bytes = encode::jpeg_draft(&solid, q, half).unwrap();
                row(kind, q as usize, bytes.len(), &solid, &decode(&bytes, 1 << 30).unwrap());
            }
            let bytes = encode::webp(&s, q as f32, 4, Default::default()).unwrap();
            row("webp", q as usize, bytes.len(), &s, &decode(&bytes, 1 << 30).unwrap());
        }
        for (colors, dither) in [(256, 1.0), (256, 0.0), (128, 1.0), (64, 1.0), (32, 1.0)] {
            let i = palette::reduce(&s, colors, dither);
            let back = Picture::new(s.width, s.height, 4, i.to_rgba()).unwrap();
            row(if dither > 0.0 { "png" } else { "png0" }, colors, 0, &s, &back);
        }
    }
}
