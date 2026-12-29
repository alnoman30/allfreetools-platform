//! Try the cut-out natively. First "input picture out.f32", then "cut picture mask.f32 out.png".
use image_engine::{compress, decode, encode, matte};
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let picture = decode::decode(&std::fs::read(&a[2]).unwrap(), 200_000_000).unwrap();
    let t = std::time::Instant::now();
    if a[1] == "input" {
        let out = matte::input(&picture).unwrap();
        println!("{:?}", t.elapsed());
        return std::fs::write(&a[3], out.iter().flat_map(|v| v.to_le_bytes()).collect::<Vec<_>>()).unwrap();
    }
    let mask: Vec<f32> = std::fs::read(&a[3]).unwrap().as_chunks::<4>().0.iter().map(|b| f32::from_le_bytes(*b)).collect();
    let out = matte::cut(&picture, &mask).unwrap();
    println!("{}x{} {:?} {:?}", out.width, out.height, t.elapsed(), matte::bounds(&out));
    let settings = compress::Settings { format: compress::Format::Png, goal: compress::Goal::Exact, keep: encode::Keep { exif: false }, background: [255; 3] };
    std::fs::write(&a[4], compress::compress(&out, &settings).unwrap().bytes).unwrap();
}
