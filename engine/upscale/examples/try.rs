//! cargo run --release --example try weights.bin part.rgba width height scale out.rgba
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let n = |i: usize| a[i].parse::<usize>().unwrap();
    let mut net = upscale_engine::Network::new(&std::fs::read(&a[1]).unwrap()).unwrap();
    let rgba = std::fs::read(&a[2]).unwrap();
    let t = std::time::Instant::now();
    let out = net.run(&rgba, n(3), n(4), n(5));
    println!("{:?}", t.elapsed());
    std::fs::write(&a[6], out).unwrap();
}
