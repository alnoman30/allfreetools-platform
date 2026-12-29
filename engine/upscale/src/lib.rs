//! Makes pictures four times larger with the "general x4v3" network of Real-ESRGAN
//! (Xintao Wang and others, BSD-3-Clause). The network is 34 small convolutions, so it
//! is written out here instead of loading a large general-purpose runtime for it.

mod conv;
mod simd;
#[cfg(target_arch = "wasm32")]
mod web;

use conv::{Conv, Layer, Room};

/// Pixels around a part that help to compute it and are then thrown away, so that the
/// parts fit together without seams.
pub const EDGE: usize = 12;

const DEPTH: usize = 64;
/// 4 by 4 new pixels of three colors for every old pixel.
const FINE: usize = 48;
const LAYERS: usize = 34;

pub struct Network {
    layers: Vec<Conv>,
    room: Room,
}

/// 16-bit floating point to 32.
fn wide(bits: u16) -> f32 {
    let (sign, power, rest) = ((bits as u32 & 0x8000) << 16, (bits as u32 >> 10) & 31, bits as u32 & 1023);
    if power == 0 {
        let small = rest as f32 / (1u32 << 24) as f32;
        return if sign == 0 { small } else { -small };
    }
    f32::from_bits(sign | ((power + 112) << 23) | (rest << 13))
}

impl Network {
    /// `file` is upscale.bin: for each layer its weights, its bias and, except for the
    /// last, its slopes, as little-endian 16-bit floats.
    pub fn new(file: &[u8]) -> Option<Network> {
        let mut rest = file.as_chunks::<2>().0;
        let mut take = |count: usize| {
            let (now, later) = rest.split_at_checked(count)?;
            rest = later;
            Some(now.iter().map(|b| wide(u16::from_le_bytes(*b))).collect::<Vec<f32>>())
        };
        let mut layers = Vec::with_capacity(LAYERS);
        for n in 0..LAYERS {
            let (inputs, outputs) = (if n == 0 { 3 } else { DEPTH }, if n + 1 == LAYERS { FINE } else { DEPTH });
            let weights = take(inputs * outputs * 9)?;
            let bias = take(outputs)?;
            let slope = if n + 1 == LAYERS { vec![1.0; outputs] } else { take(outputs)? };
            let kernel = |o: usize, i: usize| if i < inputs { *weights[(o * inputs + i) * 9..].first_chunk().unwrap() } else { [0.0; 9] };
            layers.push(Conv::new(inputs.next_multiple_of(4), outputs, kernel, bias, slope));
        }
        Some(Network { layers, room: Room::default() })
    }

    /// `rgba` is a part of a picture with `EDGE` extra pixels on every side. Returns the
    /// part itself, `scale` (2 or 4) times larger, solid RGBA.
    pub fn run(&mut self, rgba: &[u8], width: usize, height: usize, scale: usize) -> Vec<u8> {
        assert!(rgba.len() == width * height * 4 && width > 2 * EDGE && height > 2 * EDGE);
        let (w4, h4) = (width.next_multiple_of(4), height.next_multiple_of(4));
        let mut old = Layer::new(w4, h4, 4);
        for y in 0..h4 {
            for x in 0..w4 {
                let p = &rgba[(y.min(height - 1) * width + x.min(width - 1)) * 4..][..3];
                let at = old.at(x, y);
                for (d, s) in old.data[at..at + 3].iter_mut().zip(p) {
                    *d = *s as f32 / 255.0;
                }
            }
        }
        let mut now = Layer::new(w4, h4, DEPTH);
        let mut next = Layer::new(w4, h4, DEPTH);
        let (last, most) = self.layers.split_last().unwrap();
        for (n, layer) in most.iter().enumerate() {
            layer.run(if n == 0 { &old } else { &now }, &mut next, &mut self.room);
            std::mem::swap(&mut now, &mut next);
        }
        let mut fine = Layer::new(w4, h4, FINE);
        last.run(&now, &mut fine, &mut self.room);

        // The network only draws what is missing from the old pixel.
        let pixel = |x: usize, y: usize, c: usize| fine.data[fine.at(x / 4, y / 4) + c * 16 + y % 4 * 4 + x % 4] + old.data[old.at(x / 4, y / 4) + c];
        let byte = |v: f32| (v * 255.0 + 0.5).clamp(0.0, 255.0) as u8;
        let (w, h) = ((width - 2 * EDGE) * scale, (height - 2 * EDGE) * scale);
        let mut out = vec![255; w * h * 4];
        if scale == 4 {
            for (n, p) in out.as_chunks_mut::<4>().0.iter_mut().enumerate() {
                for c in 0..3 {
                    p[c] = byte(pixel(n % w + EDGE * 4, n / w + EDGE * 4, c));
                }
            }
            return out;
        }
        // Half of that, with a Catmull-Rom filter over eight pixels each way.
        const FILTER: [f32; 8] = [-0.01171875, -0.03515625, 0.11328125, 0.43359375, 0.43359375, 0.11328125, -0.03515625, -0.01171875];
        let mut lines = vec![[0f32; 3]; w * (h * 2 + 6)];
        for (n, p) in lines.iter_mut().enumerate() {
            let (x, y) = (n % w * 2 + EDGE * 4 - 3, n / w + EDGE * 4 - 3);
            for (k, f) in FILTER.iter().enumerate() {
                for c in 0..3 {
                    p[c] += f * pixel(x + k, y, c);
                }
            }
        }
        for (n, p) in out.as_chunks_mut::<4>().0.iter_mut().enumerate() {
            for c in 0..3 {
                p[c] = byte(FILTER.iter().enumerate().map(|(k, f)| f * lines[(n / w * 2 + k) * w + n % w][c]).sum());
            }
        }
        out
    }
}
