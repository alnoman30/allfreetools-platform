//! Measures how visible a change is, and finds the smallest file that still looks right.

use crate::Picture;

/// Screenshots, logos and drawings have large areas of exactly one color.
pub fn is_graphic(picture: &Picture) -> bool {
    let (w, h, c) = (picture.width as usize, picture.height as usize, picture.channels);
    if w < 2 {
        return false;
    }
    let (mut same, mut all) = (0usize, 0usize);
    for y in (0..h).step_by((h / 200).max(1)) {
        for x in (0..w - 1).step_by((w / 400).max(1)) {
            let at = (y * w + x) * c;
            same += (picture.data[at..at + c] == picture.data[at + c..at + 2 * c]) as usize;
            all += 1;
        }
    }
    same * 100 > all * 55
}

const TILE: usize = 128;
/// About 0.6 megapixels: enough to judge a photo, small enough to try many settings.
const TILES: usize = 36;

/// A smaller picture made of pieces from all over the original, from calm to busy.
pub fn sample(picture: &Picture) -> Picture {
    let (w, h, c) = (picture.width as usize, picture.height as usize, picture.channels);
    let (cols, rows) = (w / TILE, h / TILE);
    if cols * rows <= TILES * 3 / 2 {
        return picture.clone();
    }
    // How busy each piece is, from every fourth pixel.
    let mut tiles: Vec<(u64, usize, usize)> = Vec::with_capacity(cols * rows);
    let step = ((cols * rows) as f32 / 400.0).sqrt().ceil().max(1.0) as usize;
    for ty in (0..rows).step_by(step) {
        for tx in (0..cols).step_by(step) {
            let (mut sum, mut square, mut n) = (0u64, 0u64, 0u64);
            for y in (0..TILE).step_by(4) {
                for x in (0..TILE).step_by(4) {
                    let v = picture.data[((ty * TILE + y) * w + tx * TILE + x) * c + 1] as u64;
                    sum += v;
                    square += v * v;
                    n += 1;
                }
            }
            tiles.push((square - sum * sum / n, tx, ty));
        }
    }
    tiles.sort_unstable();
    let side = (TILES as f32).sqrt() as usize;
    let mut out = vec![0; side * TILE * side * TILE * c];
    for i in 0..side * side {
        let (_, tx, ty) = tiles[(i * 2 + 1) * tiles.len() / (side * side * 2)];
        let (left, top) = (i % side * TILE, i / side * TILE);
        for y in 0..TILE {
            let from = ((ty * TILE + y) * w + tx * TILE) * c;
            let to = ((top + y) * side * TILE + left) * c;
            out[to..to + TILE * c].copy_from_slice(&picture.data[from..from + TILE * c]);
        }
    }
    let mut sample = picture.with_pixels((side * TILE) as u32, (side * TILE) as u32, c, out);
    (sample.icc, sample.exif) = (None, None);
    sample
}

/// Brightness and two color planes, 0 to 255.
struct Planes {
    w: usize,
    h: usize,
    p: [Vec<f32>; 3],
}

fn planes(picture: &Picture) -> Planes {
    let n = picture.width as usize * picture.height as usize;
    let mut p = [vec![0f32; n], vec![0f32; n], vec![0f32; n]];
    for (i, px) in picture.data.chunks_exact(picture.channels).enumerate() {
        // Transparent pixels count as laid on middle gray.
        let k = if picture.channels == 4 { px[3] as f32 / 255.0 } else { 1.0 };
        let [r, g, b] = [px[0], px[1], px[2]].map(|v| v as f32 * k + 128.0 * (1.0 - k));
        let y = 0.299 * r + 0.587 * g + 0.114 * b;
        p[0][i] = y;
        p[1][i] = (b - y) * 0.564;
        p[2][i] = (r - y) * 0.713;
    }
    Planes { w: picture.width as usize, h: picture.height as usize, p }
}

fn half(v: &[f32], w: usize, h: usize) -> Vec<f32> {
    let (nw, nh) = (w / 2, h / 2);
    let mut out = Vec::with_capacity(nw * nh);
    for y in 0..nh {
        let (a, b) = (&v[y * 2 * w..][..nw * 2], &v[(y * 2 + 1) * w..][..nw * 2]);
        out.extend(a.as_chunks::<2>().0.iter().zip(b.as_chunks::<2>().0).map(|(p, q)| (p[0] + p[1] + q[0] + q[1]) * 0.25));
    }
    out
}

/// Sums over 4 by 4 cells: a, b, a², b², ab.
fn cells(a: &[f32], b: &[f32], w: usize, h: usize) -> (usize, usize, Vec<[f32; 5]>) {
    let (cw, ch) = (w / 4, h / 4);
    let mut out = vec![[0f32; 5]; cw * ch];
    for y in 0..ch * 4 {
        let (ra, rb) = (&a[y * w..][..cw * 4], &b[y * w..][..cw * 4]);
        let row = &mut out[y / 4 * cw..][..cw];
        for ((cell, p), q) in row.iter_mut().zip(ra.as_chunks::<4>().0).zip(rb.as_chunks::<4>().0) {
            let mut s = [0f32; 5];
            for i in 0..4 {
                s[0] += p[i];
                s[1] += q[i];
                s[2] += p[i] * p[i];
                s[3] += q[i] * q[i];
                s[4] += p[i] * q[i];
            }
            for i in 0..5 {
                cell[i] += s[i];
            }
        }
    }
    (cw, ch, out)
}

pub const FEATURES: usize = 20;

/// Structure lost, structure added, and the worst spots, at several viewing distances.
pub fn features(a: &Picture, b: &Picture) -> [f32; FEATURES] {
    let (mut pa, mut pb) = (planes(a), planes(b));
    let mut out = [0f32; FEATURES];
    let mut at = 0;
    for scale in 0..3 {
        for channel in 0..3 {
            if channel > 0 && scale == 0 {
                continue;
            }
            let c2 = if channel == 0 { 30.0 } else { 20.0 };
            let (cw, ch, s) = cells(&pa.p[channel], &pb.p[channel], pa.w, pa.h);
            let (mut mean, mut worst, mut lost, mut n) = (0f64, 0f64, 0f64, 0f64);
            for y in 0..ch.saturating_sub(1) {
                for x in 0..cw.saturating_sub(1) {
                    let (p, q, r, t) = (&s[y * cw + x], &s[y * cw + x + 1], &s[(y + 1) * cw + x], &s[(y + 1) * cw + x + 1]);
                    let sum: [f32; 5] = std::array::from_fn(|i| (p[i] + q[i] + r[i] + t[i]) / 64.0);
                    let (ma, mb) = (sum[0], sum[1]);
                    let (va, vb, cov) = ((sum[2] - ma * ma).max(0.0), (sum[3] - mb * mb).max(0.0), sum[4] - ma * mb);
                    let level = (ma - mb) * (ma - mb);
                    let d = 1.0 - (2.0 * cov + c2) / (va + vb + c2) * (1.0 - level / (level + 400.0));
                    let d = d as f64;
                    mean += d;
                    worst += d * d * d * d;
                    lost += ((va - vb).max(0.0) / (va + vb + c2)) as f64;
                    n += 1.0;
                }
            }
            let n = n.max(1.0);
            out[at] = (mean / n) as f32;
            out[at + 1] = (worst / n).powf(0.25) as f32;
            if channel == 0 {
                out[at + 2] = (lost / n) as f32;
                at += 1;
            }
            at += 2;
        }
        if scale < 2 {
            for p in [&mut pa, &mut pb] {
                for v in &mut p.p {
                    *v = half(v, p.w, p.h);
                }
                (p.w, p.h) = (p.w / 2, p.h / 2);
            }
        }
    }
    out
}

/// Tuned against SSIMULACRA2 with `examples/measure.rs`: on pictures left out of the
/// tuning it lands within about 2 points, in a small part of the time.
const WEIGHTS: [f32; FEATURES] = [
    0.0, 47.143, 0.0, 0.0, 0.0, 5.312, 0.0, 8.763, 0.0, 8.087, 168.921, 0.0, 10.999, 24.591, 0.0, 14.586, 0.0, 0.0, 0.0, 0.0,
];

/// How alike two pictures of the same size look. 100 is identical, 90 cannot be told
/// apart, 70 is good, and below 50 the damage is plain to see.
pub fn score(a: &Picture, b: &Picture) -> f32 {
    let f = features(a, b);
    let damage: f32 = f.iter().zip(WEIGHTS).map(|(f, w)| f.max(0.0).powf(0.6) * w).sum();
    if damage < 0.05 { 100.0 } else { 98.0 - damage }
}
