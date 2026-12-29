//! A 3 by 3 convolution, done the Winograd way: blocks of 4 by 4 results need 36
//! multiplications instead of 144. The matrices are F(4x4, 3x3) from Lavin and Gray,
//! "Fast Algorithms for Convolutional Neural Networks".

use crate::simd::F4;

/// Pictures inside the network: rows of pixels with `depth` numbers each, and one row
/// and column of zeros all around, which is what the network expects at an edge.
pub struct Layer {
    pub width: usize,
    pub height: usize,
    pub depth: usize,
    pub data: Vec<f32>,
}

impl Layer {
    pub fn new(width: usize, height: usize, depth: usize) -> Layer {
        Layer { width, height, depth, data: vec![0.0; (width + 2) * (height + 2) * depth] }
    }
    #[inline(always)]
    pub fn at(&self, x: usize, y: usize) -> usize {
        ((y + 1) * (self.width + 2) + x + 1) * self.depth
    }
}

pub struct Conv {
    inputs: usize,
    outputs: usize,
    /// Per frequency, `inputs` rows of `outputs` weights.
    weights: Vec<f32>,
    bias: Vec<f32>,
    /// What negative results are multiplied by. 1 leaves them alone.
    slope: Vec<f32>,
}

/// Blocks worked on together. Their numbers fit the second-level cache.
const BATCH: usize = 24;
/// Blocks per step of the multiplication. Four was the fastest in Chrome.
const STEP: usize = 4;

/// Room that every convolution can reuse.
#[derive(Default)]
pub struct Room {
    before: Vec<f32>,
    after: Vec<f32>,
}

impl Conv {
    /// `kernel` holds 9 weights for each input of each output, both rounded up to four.
    pub fn new(inputs: usize, outputs: usize, kernel: impl Fn(usize, usize) -> [f32; 9], bias: Vec<f32>, slope: Vec<f32>) -> Conv {
        assert!(outputs.is_multiple_of(8) && inputs.is_multiple_of(4) && bias.len() == outputs && slope.len() == outputs);
        let mut weights = vec![0.0; 36 * inputs * outputs];
        let line = |g: [f32; 3]| {
            let (even, odd) = ((g[0] + g[2]) / 6.0, g[1] / 6.0);
            let (far, wide) = (g[0] / 24.0 + g[2] / 6.0, g[1] / 12.0);
            [g[0] / 4.0, -even - odd, -even + odd, far + wide, far - wide, g[2]]
        };
        for o in 0..outputs {
            for i in 0..inputs {
                let k = kernel(o, i);
                let rows: [[f32; 6]; 3] = std::array::from_fn(|y| line([k[y * 3], k[y * 3 + 1], k[y * 3 + 2]]));
                for x in 0..6 {
                    for (y, v) in line([rows[0][x], rows[1][x], rows[2][x]]).into_iter().enumerate() {
                        weights[((y * 6 + x) * inputs + i) * outputs + o] = v;
                    }
                }
            }
        }
        Conv { inputs, outputs, weights, bias, slope }
    }

    /// Both sides must be multiples of four.
    pub fn run(&self, from: &Layer, to: &mut Layer, room: &mut Room) {
        assert!(from.width.is_multiple_of(4) && from.height.is_multiple_of(4));
        assert!(from.depth == self.inputs && to.depth == self.outputs && (from.width, from.height) == (to.width, to.height));
        room.before.resize(36 * BATCH * self.inputs, 0.0);
        room.after.resize(36 * BATCH * self.outputs, 0.0);
        let across = from.width / 4;
        let blocks = across * (from.height / 4);
        for first in (0..blocks).step_by(BATCH) {
            let count = BATCH.min(blocks - first);
            let place = |n: usize| ((first + n) % across * 4, (first + n) / across * 4);
            for n in 0..count {
                self.enter(from, place(n), n, &mut room.before);
            }
            for f in 0..36 {
                let size = BATCH * self.inputs;
                let before = &room.before[f * size..][..size];
                let weights = &self.weights[f * self.inputs * self.outputs..][..self.inputs * self.outputs];
                let after = &mut room.after[f * BATCH * self.outputs..][..BATCH * self.outputs];
                let mut n = 0;
                while n + STEP <= count {
                    self.multiply::<STEP>(&before[n * self.inputs..], weights, &mut after[n * self.outputs..]);
                    n += STEP;
                }
                while n < count {
                    self.multiply::<1>(&before[n * self.inputs..], weights, &mut after[n * self.outputs..]);
                    n += 1;
                }
            }
            for n in 0..count {
                self.leave(&room.after, n, to, place(n));
            }
        }
    }

    #[inline(always)]
    fn enter(&self, from: &Layer, (x, y): (usize, usize), n: usize, before: &mut [f32]) {
        #[inline(always)]
        fn line(d: [F4; 6]) -> [F4; 6] {
            let (two, four, five) = (F4::splat(2.0), F4::splat(4.0), F4::splat(5.0));
            let a = d[4].sub(d[2].mul(four));
            let b = d[3].sub(d[1].mul(four));
            let c = d[4].sub(d[2]);
            let e = d[3].sub(d[1]).mul(two);
            [d[0].mul(four).add(d[4]).sub(d[2].mul(five)), a.add(b), a.sub(b), c.add(e), c.sub(e), d[1].mul(four).add(d[5]).sub(d[3].mul(five))]
        }
        let stride = (from.width + 2) * from.depth;
        let start = from.at(x, y) - stride - from.depth;
        let rows: [&[f32]; 6] = std::array::from_fn(|r| &from.data[start + r * stride..][..6 * from.depth]);
        for c in (0..self.inputs).step_by(4) {
            let half: [[F4; 6]; 6] = std::array::from_fn(|r| line(std::array::from_fn(|k| F4::load(rows[r][k * from.depth + c..].first_chunk().unwrap()))));
            for k in 0..6 {
                let done = line(std::array::from_fn(|r| half[r][k]));
                for (r, v) in done.into_iter().enumerate() {
                    v.store(before[((r * 6 + k) * BATCH + n) * self.inputs + c..].first_chunk_mut().unwrap());
                }
            }
        }
    }

    /// `N` blocks times the weights of one frequency.
    #[inline(always)]
    fn multiply<const N: usize>(&self, before: &[f32], weights: &[f32], after: &mut [f32]) {
        let (inputs, outputs) = (self.inputs, self.outputs);
        assert!(before.len() >= N * inputs && after.len() >= N * outputs && weights.len() == inputs * outputs);
        for o in (0..outputs).step_by(8) {
            let mut sum = [[F4::splat(0.0); 2]; N];
            for i in 0..inputs {
                // Safe: i < inputs and o + 8 <= outputs, and the sizes are checked above.
                let (w0, w1) = unsafe {
                    let row = weights.as_ptr().add(i * outputs + o);
                    (F4::load(&*(row as *const [f32; 4])), F4::load(&*(row.add(4) as *const [f32; 4])))
                };
                for (n, sum) in sum.iter_mut().enumerate() {
                    let v = F4::splat(unsafe { *before.get_unchecked(n * inputs + i) });
                    sum[0] = sum[0].plus(v, w0);
                    sum[1] = sum[1].plus(v, w1);
                }
            }
            for (n, sum) in sum.into_iter().enumerate() {
                sum[0].store(after[n * outputs + o..].first_chunk_mut().unwrap());
                sum[1].store(after[n * outputs + o + 4..].first_chunk_mut().unwrap());
            }
        }
    }

    #[inline(always)]
    fn leave(&self, after: &[f32], n: usize, to: &mut Layer, (x, y): (usize, usize)) {
        #[inline(always)]
        fn line(m: [F4; 6]) -> [F4; 4] {
            let (two, four, eight) = (F4::splat(2.0), F4::splat(4.0), F4::splat(8.0));
            let (a, b) = (m[1].add(m[2]), m[1].sub(m[2]));
            let (c, d) = (m[3].add(m[4]), m[3].sub(m[4]));
            [m[0].add(a).add(c), b.plus(d, two), a.plus(c, four), b.plus(d, eight).add(m[5])]
        }
        let depth = self.outputs;
        let stride = (to.width + 2) * depth;
        let start = to.at(x, y);
        for c in (0..depth).step_by(4) {
            let half: [[F4; 4]; 6] =
                std::array::from_fn(|r| line(std::array::from_fn(|k| F4::load(after[((r * 6 + k) * BATCH + n) * depth + c..].first_chunk().unwrap()))));
            let bias = F4::load(self.bias[c..].first_chunk().unwrap());
            let slope = F4::load(self.slope[c..].first_chunk().unwrap());
            for k in 0..4 {
                let done = line(std::array::from_fn(|r| half[r][k]));
                for (r, v) in done.into_iter().enumerate() {
                    v.add(bias).leak(slope).store(to.data[start + r * stride + k * depth + c..].first_chunk_mut().unwrap());
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn gives_the_same_as_the_long_way() {
        let mut seed = 7u32;
        let mut random = || {
            seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
            (seed >> 8) as f32 / (1 << 23) as f32 - 1.0
        };
        let (width, height, inputs, outputs) = (20, 12, 4, 8);
        let kernels: Vec<[f32; 9]> = (0..inputs * outputs).map(|_| std::array::from_fn(|_| random())).collect();
        let bias: Vec<f32> = (0..outputs).map(|_| random()).collect();
        let slope: Vec<f32> = (0..outputs).map(|_| random()).collect();
        let mut from = Layer::new(width, height, inputs);
        for y in 0..height {
            for x in 0..width {
                let at = from.at(x, y);
                from.data[at..at + inputs].fill_with(&mut random);
            }
        }
        let mut to = Layer::new(width, height, outputs);
        Conv::new(inputs, outputs, |o, i| kernels[o * inputs + i], bias.clone(), slope.clone()).run(&from, &mut to, &mut Room::default());
        for y in 0..height {
            for x in 0..width {
                for o in 0..outputs {
                    let mut sum = bias[o];
                    for i in 0..inputs {
                        for k in 0..9 {
                            // One row and column earlier is where the window starts.
                            let start = from.at(x, y) - (width + 2) * inputs - inputs;
                            sum += kernels[o * inputs + i][k] * from.data[start + k / 3 * (width + 2) * inputs + k % 3 * inputs + i];
                        }
                    }
                    let right = if sum < 0.0 { sum * slope[o] } else { sum };
                    assert!((right - to.data[to.at(x, y) + o]).abs() < 1e-3, "{x} {y} {o}: {right} {}", to.data[to.at(x, y) + o]);
                }
            }
        }
    }
}
