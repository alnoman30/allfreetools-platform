//! Reduces a picture to a small set of colors (for PNG).
//!
//! Colors are picked by splitting the most varied groups and then settling them
//! (k-means). Pixels are mapped with error diffusion, held back in busy areas,
//! where it would only add noise and size.

use std::collections::HashMap;

use crate::Picture;

pub struct Indexed {
    pub palette: Vec<[u8; 4]>,
    pub pixels: Vec<u8>,
}

/// Brightness, blueness, redness and opacity, scaled so that plain distance is
/// close to visible difference. Color is multiplied by opacity.
type Color = [f32; 4];

fn to_space([r, g, b, a]: [f32; 4]) -> Color {
    let y = 0.299 * r + 0.587 * g + 0.114 * b;
    let k = a / 255.0;
    [y * k, (b - y) * 0.40 * k, (r - y) * 0.55 * k, a * 1.2]
}

fn from_space([y, b, r, a]: Color) -> [u8; 4] {
    let a = (a / 1.2).clamp(0.0, 255.0);
    if a < 0.5 {
        return [0; 4];
    }
    let k = 255.0 / a;
    let (y, b, r) = (y * k, b * k / 0.40, r * k / 0.55);
    let (red, blue) = (r + y, b + y);
    let green = (y - 0.299 * red - 0.114 * blue) / 0.587;
    [red, green, blue, a].map(|v| v.round().clamp(0.0, 255.0) as u8)
}

fn distance(a: &Color, b: &Color) -> f32 {
    let d = [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]];
    d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3]
}

fn nearest(palette: &[Color], color: &Color) -> usize {
    let mut best = (f32::MAX, 0);
    for (i, p) in palette.iter().enumerate() {
        let d = distance(p, color);
        if d < best.0 {
            best = (d, i);
        }
    }
    best.1
}

struct Entry {
    color: Color,
    weight: f32,
}

/// Groups near-identical colors, so photos of any size lead to a list of modest length.
/// Also tells whether some pixels are fully see-through.
fn histogram(picture: &Picture) -> (Vec<Entry>, bool) {
    let mut solid = vec![[0u32; 4]; 1 << 18];
    let mut clear: HashMap<[u8; 4], [u32; 5]> = HashMap::new();
    let mut hidden = false;
    for p in picture.data.chunks_exact(picture.channels) {
        let a = if picture.channels == 4 { p[3] } else { 255 };
        match a {
            255 => {
                let cell = &mut solid[(p[0] as usize >> 2) << 12 | (p[1] as usize >> 2) << 6 | p[2] as usize >> 2];
                for i in 0..3 {
                    cell[i] = cell[i].wrapping_add(p[i] as u32);
                }
                cell[3] += 1;
            }
            0 => hidden = true,
            _ => {
                let cell = clear.entry([p[0] >> 3, p[1] >> 3, p[2] >> 3, a >> 3]).or_default();
                for i in 0..3 {
                    cell[i] = cell[i].wrapping_add(p[i] as u32);
                }
                cell[3] = cell[3].wrapping_add(a as u32);
                cell[4] += 1;
            }
        }
    }
    // Small areas count for more than their share, or a small logo in a large photo
    // would lose its color.
    let weigh = |n: u32| (n as f32).powf(0.75);
    let mut entries: Vec<Entry> = Vec::new();
    for c in solid.iter().filter(|c| c[3] > 0) {
        let n = c[3] as f32;
        entries.push(Entry { color: to_space([c[0] as f32 / n, c[1] as f32 / n, c[2] as f32 / n, 255.0]), weight: weigh(c[3]) });
    }
    let mut partly: Vec<_> = clear.into_iter().collect();
    partly.sort_unstable();
    for (_, c) in partly {
        let n = c[4] as f32;
        entries.push(Entry { color: to_space([c[0] as f32 / n, c[1] as f32 / n, c[2] as f32 / n, c[3] as f32 / n]), weight: weigh(c[4]) });
    }
    (entries, hidden)
}

/// Weighted mean and, per axis, how far the entries spread around it.
fn spread(entries: &[Entry]) -> (Color, Color) {
    let (mut sum, mut square, mut weight) = ([0f64; 4], [0f64; 4], 0f64);
    for e in entries {
        let w = e.weight as f64;
        weight += w;
        for i in 0..4 {
            let v = e.color[i] as f64;
            sum[i] += v * w;
            square[i] += v * v * w;
        }
    }
    let mean = sum.map(|s| (s / weight) as f32);
    let var = std::array::from_fn(|i| (square[i] - sum[i] * sum[i] / weight).max(0.0) as f32);
    (mean, var)
}

fn choose(entries: &mut [Entry], colors: usize) -> Vec<Color> {
    struct Group {
        start: usize,
        end: usize,
        mean: Color,
        var: Color,
    }
    let group = |entries: &[Entry], start: usize, end: usize| {
        let (mean, var) = spread(&entries[start..end]);
        Group { start, end, mean, var }
    };
    let mut groups = vec![group(entries, 0, entries.len())];
    while groups.len() < colors {
        let score = |g: &Group| if g.end - g.start > 1 { g.var.iter().sum::<f32>() } else { 0.0 };
        let Some((at, _)) = groups.iter().enumerate().max_by(|a, b| score(a.1).total_cmp(&score(b.1))).filter(|g| score(g.1) > 0.0) else { break };
        let g = groups.swap_remove(at);
        let axis = (0..4).max_by(|&a, &b| g.var[a].total_cmp(&g.var[b])).unwrap_or(0);
        let part = &mut entries[g.start..g.end];
        let mut split = 0;
        for i in 0..part.len() {
            if part[i].color[axis] < g.mean[axis] {
                part.swap(i, split);
                split += 1;
            }
        }
        let split = split.clamp(1, part.len() - 1);
        groups.push(group(entries, g.start, g.start + split));
        groups.push(group(entries, g.start + split, g.end));
    }
    let mut palette: Vec<Color> = groups.iter().map(|g| g.mean).collect();

    let rounds = if entries.len() > 60_000 { 4 } else { 8 };
    let mut owner = vec![0usize; entries.len()];
    for _ in 0..rounds {
        let mut sums = vec![([0f32; 4], 0f32); palette.len()];
        let mut moved = 0;
        for (e, o) in entries.iter().zip(&mut owner) {
            let i = nearest(&palette, &e.color);
            moved += (*o != i) as usize;
            *o = i;
            for k in 0..4 {
                sums[i].0[k] += e.color[k] * e.weight;
            }
            sums[i].1 += e.weight;
        }
        for (p, (sum, weight)) in palette.iter_mut().zip(&sums) {
            if *weight > 0.0 {
                *p = sum.map(|s| s / weight);
            }
        }
        if moved * 200 < entries.len() {
            break;
        }
    }
    palette
}

/// For each small cube of colors, the few palette entries that can be nearest in it.
struct Lookup {
    cells: Vec<Option<Box<[(Color, u8)]>>>,
}

const CELL_BITS: usize = 5;

impl Lookup {
    fn find(&mut self, palette: &[Color], rgb: [f32; 3], color: &Color) -> usize {
        let cell = rgb.map(|v| (v as i32).clamp(0, 255) as usize >> (8 - CELL_BITS));
        let slot = &mut self.cells[cell[0] << (2 * CELL_BITS) | cell[1] << CELL_BITS | cell[2]];
        let list = slot.get_or_insert_with(|| {
            let size = (256 >> CELL_BITS) as f32;
            let corner = |i: usize, j: usize, k: usize| to_space([(cell[0] + i) as f32 * size, (cell[1] + j) as f32 * size, (cell[2] + k) as f32 * size, 255.0]);
            let (low, high) = (corner(0, 0, 0), corner(1, 1, 1));
            let middle = std::array::from_fn(|i| (low[i] + high[i]) / 2.0);
            let mut radius = 0f32;
            for n in 0..8 {
                radius = radius.max(distance(&corner(n & 1, n >> 1 & 1, n >> 2), &middle));
            }
            let away: Vec<f32> = palette.iter().map(|p| distance(p, &middle).sqrt()).collect();
            let limit = away.iter().copied().fold(f32::MAX, f32::min) + 2.0 * radius.sqrt() + 0.01;
            palette.iter().zip(&away).enumerate().filter(|(_, (_, d))| **d <= limit).map(|(i, (p, _))| (*p, i as u8)).collect()
        });
        let mut best = (f32::MAX, 0);
        for (p, i) in list.iter() {
            let d = distance(p, color);
            if d < best.0 {
                best = (d, *i);
            }
        }
        best.1 as usize
    }
}

/// `dither` from 0 (none) to 1 (full).
pub fn reduce(picture: &Picture, colors: usize, dither: f32) -> Indexed {
    let (mut entries, hidden) = histogram(picture);
    let colors = colors.clamp(2, 256) - hidden as usize;
    let mut palette: Vec<[u8; 4]> = if entries.is_empty() { Vec::new() } else { choose(&mut entries, colors).into_iter().map(from_space).collect() };
    // See-through pixels get an entry of their own, so they stay fully see-through.
    let clear = palette.len();
    if hidden {
        palette.push([0; 4]);
    }
    // Use the rounded colors from here on: those are what people will see.
    let space: Vec<Color> = palette.iter().map(|p| to_space(p.map(|v| v as f32))).collect();
    let mut lookup = Lookup { cells: vec![None; 1 << (3 * CELL_BITS)] };

    let (w, h, c) = (picture.width as usize, picture.height as usize, picture.channels);
    let data = &picture.data;
    let mut pixels = vec![0u8; w * h];
    let mut now = vec![[0f32; 4]; w + 2];
    let mut next = vec![[0f32; 4]; w + 2];
    let luma = |x: usize, y: usize| {
        let p = &data[(y * w + x) * c..][..3];
        (p[0] as i32 * 77 + p[1] as i32 * 150 + p[2] as i32 * 29) >> 8
    };
    for y in 0..h {
        let forward = y % 2 == 0;
        for i in 0..w {
            let x = if forward { i } else { w - 1 - i };
            let at = (y * w + x) * c;
            let p = &data[at..at + c];
            let alpha = if c == 4 { p[3] } else { 255 };
            let error = now[x + 1];
            if alpha == 0 {
                pixels[y * w + x] = clear as u8;
                continue;
            }
            let plain = to_space([p[0] as f32, p[1] as f32, p[2] as f32, alpha as f32]);
            let mut want = plain;
            if dither > 0.0 {
                for k in 0..4 {
                    want[k] += error[k];
                }
            }
            let index = if alpha == 255 {
                let (red, blue) = (want[2] / 0.55 + want[0], want[1] / 0.40 + want[0]);
                let green = (want[0] - 0.299 * red - 0.114 * blue) / 0.587;
                want[3] = plain[3];
                lookup.find(&space, [red, green, blue], &want)
            } else {
                nearest(&space, &want)
            };
            pixels[y * w + x] = index as u8;
            if dither > 0.0 {
                // Contrast with the neighbours tells smooth from busy.
                let here = luma(x, y);
                let mut contrast = (luma((x + 1).min(w - 1), y) - here).abs();
                contrast = contrast.max((luma(x, (y + 1).min(h - 1)) - here).abs());
                let share = dither * if contrast <= 3 { 0.95 } else if contrast < 24 { 0.95 - (contrast - 3) as f32 * 0.02 } else { 0.5 };
                let got = &space[index];
                let miss: Color = std::array::from_fn(|k| ((want[k] - got[k]) * share).clamp(-48.0, 48.0));
                let (ahead, behind) = if forward { (x + 2, x) } else { (x, x + 2) };
                for k in 0..4 {
                    now[ahead][k] += miss[k] * (7.0 / 16.0);
                    next[behind][k] += miss[k] * (3.0 / 16.0);
                    next[x + 1][k] += miss[k] * (5.0 / 16.0);
                    next[ahead][k] += miss[k] * (1.0 / 16.0);
                }
            }
        }
        std::mem::swap(&mut now, &mut next);
        next.fill([0.0; 4]);
    }
    Indexed { palette, pixels }
}

impl Indexed {
    /// Back to RGBA, to compare with the original.
    pub fn to_rgba(&self) -> Vec<u8> {
        self.pixels.iter().flat_map(|&i| self.palette[i as usize]).collect()
    }
}
