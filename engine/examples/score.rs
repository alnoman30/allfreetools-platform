//! Scores files against an original with SSIMULACRA2: score original a b c
use fast_ssim2::{PixelFormat, PixelView, compute_ssimulacra2};
use image_engine::decode::decode;
fn main() {
    let files: Vec<_> = std::env::args().skip(1).map(|p| decode(&std::fs::read(&p).unwrap(), 1 << 30).unwrap().flatten([255; 3])).collect();
    let view = |i: usize| PixelView::new(&files[i].data, files[i].width, files[i].height, files[i].width as usize * 3, PixelFormat::RGB8_SRGB).unwrap();
    for i in 1..files.len() {
        print!("{:.2} ", compute_ssimulacra2(&view(0), &view(i)).unwrap());
    }
    println!();
}
