//! cargo run --release --example try -- balanced photo.jpg ...
use image_engine::{compress::*, decode::decode};
use std::time::Instant;
fn main() {
    let mut args = std::env::args().skip(1);
    let (format, goal, dir) = (args.next().unwrap(), args.next().unwrap(), args.next().unwrap());
    for path in args {
        let bytes = std::fs::read(&path).unwrap();
        let t = Instant::now();
        let picture = match decode(&bytes, 1 << 30) { Ok(p) => p, Err(e) => { println!("{path}: {e}"); continue } };
        let opened = t.elapsed();
        let format = match (format.as_str(), picture.source.format) { ("jpg", _) | ("same", "jpeg" | "heic") => Format::Jpeg, ("webp", _) | ("same", "webp") => Format::Webp, _ => Format::Png };
        let goal = if let Some(k) = goal.strip_suffix("kb") { Goal::Bytes(k.parse::<usize>().unwrap() * 1000) } else if goal == "exact" { Goal::Exact } else { Goal::Look(goal.parse().unwrap()) };
        match compress(&picture, &Settings { format, goal, keep: Default::default(), background: [255; 3] }) {
            Ok(o) => {
                let name = std::path::Path::new(&path).file_stem().unwrap().to_string_lossy().to_string();
                let ext = match format { Format::Jpeg => "jpg", Format::Png => "png", Format::Webp => "webp" };
                std::fs::write(format!("{dir}/{name}.{ext}"), &o.bytes).unwrap();
                println!("{:<44} {:>5}x{:<5} src {:?} {:>7} -> {:>7} KB  q{:<3} {}x{} open {}ms total {}ms", &path[path.len().saturating_sub(44)..], picture.width, picture.height, picture.source.jpeg_quality, bytes.len() / 1000, o.bytes.len() / 1000, o.quality, o.width, o.height, opened.as_millis(), t.elapsed().as_millis());
            }
            Err(e) => println!("{path}: {e}"),
        }
    }
}
