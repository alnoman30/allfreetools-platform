//! Cuts a subject out of a picture. A neural network says roughly where the subject is
//! (see src/lib/image/cutout.worker.ts). This file prepares the picture for it, then
//! turns its small mask into clean edges at full size.

use crate::{Picture, Result, resize};

/// The network looks at pictures of this size.
pub const SIDE: usize = 1024;

/// Planes of red, green and blue from -0.5 to 0.5.
pub fn input(picture: &Picture) -> Result<Vec<f32>> {
    let small = resize::resize(&picture.flatten([255; 3]), SIDE as u32, SIDE as u32)?;
    let mut out = vec![0.0; SIDE * SIDE * 3];
    for (i, p) in small.data.as_chunks::<3>().0.iter().enumerate() {
        for c in 0..3 {
            out[c * SIDE * SIDE + i] = p[c] as f32 / 255.0 - 0.5;
        }
    }
    Ok(out)
}

/// Numbers on a grid, `N` for each place.
struct Grid<const N: usize> {
    width: usize,
    height: usize,
    data: Vec<[f32; N]>,
}

impl<const N: usize> Grid<N> {
    /// The value between places. `x` and `y` run from 0 to 1 over the whole grid.
    #[inline(always)]
    fn at(&self, x: f32, y: f32) -> [f32; N] {
        let (x, y) = ((x * self.width as f32 - 0.5).max(0.0), (y * self.height as f32 - 0.5).max(0.0));
        let (x0, y0) = ((x as usize).min(self.width - 1), (y as usize).min(self.height - 1));
        let (x1, y1) = ((x0 + 1).min(self.width - 1), (y0 + 1).min(self.height - 1));
        let (fx, fy) = ((x - x0 as f32).min(1.0), (y - y0 as f32).min(1.0));
        let (a, b) = (&self.data[y0 * self.width + x0], &self.data[y0 * self.width + x1]);
        let (c, d) = (&self.data[y1 * self.width + x0], &self.data[y1 * self.width + x1]);
        std::array::from_fn(|i| {
            let (top, low) = (a[i] + (b[i] - a[i]) * fx, c[i] + (d[i] - c[i]) * fx);
            top + (low - top) * fy
        })
    }

    /// Every place becomes the average of the square around it. The time does not
    /// depend on the size of the square.
    fn blur(self, radius: usize) -> Grid<N> {
        let across = lines(&self.data, self.width, self.height, radius);
        Grid { width: self.width, height: self.height, data: lines(&across, self.height, self.width, radius) }
    }
}

/// Averages along each line, and turns the grid on its side so that two rounds do both ways.
fn lines<const N: usize>(from: &[[f32; N]], width: usize, height: usize, radius: usize) -> Vec<[f32; N]> {
    let mut out = vec![[0.0; N]; from.len()];
    for (y, line) in from.chunks_exact(width).enumerate() {
        let mut sum = [0.0f64; N];
        let mut count = 0.0;
        for p in &line[..radius.min(width)] {
            (0..N).for_each(|i| sum[i] += p[i] as f64);
            count += 1.0;
        }
        for x in 0..width {
            if let Some(p) = line.get(x + radius) {
                (0..N).for_each(|i| sum[i] += p[i] as f64);
                count += 1.0;
            }
            if x > radius {
                (0..N).for_each(|i| sum[i] -= line[x - radius - 1][i] as f64);
                count -= 1.0;
            }
            out[x * height + y] = std::array::from_fn(|i| (sum[i] / count) as f32);
        }
    }
    out
}

/// Finds how the mask follows the colors around each place, as `alpha = a * color + b`
/// ("Guided Image Filtering", He, Sun and Tang). Applied to the full-size picture, that
/// puts the edge exactly where the colors change.
fn follow(colors: &Grid<3>, mask: &Grid<1>, radius: usize, calm: f32) -> Grid<4> {
    let (width, height) = (colors.width, colors.height);
    let sums = colors
        .data
        .iter()
        .zip(&mask.data)
        .map(|(&[r, g, b], &[m])| [r, g, b, m, r * m, g * m, b * m, r * r, r * g, r * b, g * g, g * b, b * b])
        .collect();
    let means = Grid::<13> { width, height, data: sums }.blur(radius);
    let data = means
        .data
        .iter()
        .map(|&[r, g, b, m, rm, gm, bm, rr, rg, rb, gg, gb, bb]| {
            let (a11, a12, a13) = (rr - r * r + calm, rg - r * g, rb - r * b);
            let (a22, a23, a33) = (gg - g * g + calm, gb - g * b, bb - b * b + calm);
            let (v1, v2, v3) = (rm - r * m, gm - g * m, bm - b * m);
            let (c11, c12, c13) = (a22 * a33 - a23 * a23, a13 * a23 - a12 * a33, a12 * a23 - a13 * a22);
            let (c22, c23, c33) = (a11 * a33 - a13 * a13, a12 * a13 - a11 * a23, a11 * a22 - a12 * a12);
            let size = 1.0 / (a11 * c11 + a12 * c12 + a13 * c13);
            let (x, y, z) = ((c11 * v1 + c12 * v2 + c13 * v3) * size, (c12 * v1 + c22 * v2 + c23 * v3) * size, (c13 * v1 + c23 * v2 + c33 * v3) * size);
            [x, y, z, m - x * r - y * g - z * b]
        })
        .collect();
    Grid::<4> { width, height, data }.blur(radius)
}

/// Average colors of the subject and of the background around each place, with a rough
/// guess from far away filling the places that have none nearby.
fn around(colors: &Grid<3>, alpha: &[f32], radius: usize) -> Grid<6> {
    let (width, height) = (colors.width, colors.height);
    let weigh = || {
        let data = colors.data.iter().zip(alpha).map(|(&[r, g, b], &a)| [r * a, g * a, b * a, a, r * (1.0 - a), g * (1.0 - a), b * (1.0 - a), 1.0 - a]).collect();
        Grid::<8> { width, height, data }
    };
    let (near, far) = (weigh().blur(radius), weigh().blur(radius * 12));
    let data = near
        .data
        .iter()
        .zip(&far.data)
        .map(|(n, f)| {
            std::array::from_fn(|i| {
                let (part, color) = (i / 3 * 4 + 3, i / 3 * 4 + i % 3);
                (n[color] + 0.02 * f[color]) / (n[part] + 0.02 * f[part]).max(1e-6)
            })
        })
        .collect();
    Grid { width, height, data }
}

/// The subject on a see-through background. `mask` is what the network returned.
/// Fails with "no-subject" when it found nothing.
pub fn cut(picture: &Picture, mask: &[f32]) -> Result<Picture> {
    if mask.len() != SIDE * SIDE {
        return Err("The mask has the wrong size.".into());
    }
    let (low, high) = mask.iter().fold((f32::MAX, f32::MIN), |(l, h), &v| (l.min(v), h.max(v)));
    if high < 0.4 || high - low < 0.2 {
        return Err("no-subject".into());
    }
    let mask = Grid::<1> { width: SIDE, height: SIDE, data: mask.iter().map(|v| [(v - low) / (high - low)]).collect() };

    // The slow part happens on a copy about as large as the mask.
    let solid = if picture.channels == 4 { picture.flatten([255; 3]) } else { picture.clone() };
    let shrink = (SIDE as f32 / solid.width.max(solid.height) as f32).min(1.0);
    let small = resize::resize(&solid, ((solid.width as f32 * shrink).round() as u32).max(1), ((solid.height as f32 * shrink).round() as u32).max(1))?;
    let (width, height) = (small.width as usize, small.height as usize);
    let center = |i: usize, all: usize| (i as f32 + 0.5) / all as f32;
    let colors = Grid::<3> { width, height, data: small.data.as_chunks::<3>().0.iter().map(|p| p.map(|v| v as f32 / 255.0)).collect() };
    let rough = Grid::<1> { width, height, data: (0..width * height).map(|i| mask.at(center(i % width, width), center(i / width, height))).collect() };
    // About as far as the network can be off, which is less in small pictures.
    let reach = (width.max(height) * 3).div_ceil(SIDE);
    let fit = follow(&colors, &rough, reach, 2e-4);
    // Only near an edge. Elsewhere the network is right, and colors would add noise.
    let edge = Grid::<1> { width, height, data: rough.data.iter().map(|&[m]| [if m > 0.03 && m < 0.97 { 1.0 } else { 0.0 }]).collect() }.blur(3);

    let finish = |m: f32, e: f32, [a, b, c, d]: [f32; 4], [r, g, bl]: [f32; 3]| {
        let near = (e * 4.0).min(1.0);
        let fitted = (a * r + b * g + c * bl + d).clamp(0.0, 1.0);
        let v = m + (fitted - m) * near;
        ((v - 0.03) / 0.94).clamp(0.0, 1.0)
    };
    let alpha: Vec<f32> = (0..width * height).map(|i| finish(rough.data[i][0], edge.data[i][0], fit.data[i], colors.data[i])).collect();
    let around = around(&colors, &alpha, reach + 2);

    let (full, tall) = (solid.width as usize, solid.height as usize);
    let mut out = vec![0u8; full * tall * 4];
    for (i, (to, from)) in out.as_chunks_mut::<4>().0.iter_mut().zip(solid.data.as_chunks::<3>().0).enumerate() {
        let (x, y) = (center(i % full, full), center(i / full, tall));
        let [m] = mask.at(x, y);
        let [e] = edge.at(x, y);
        if e == 0.0 && m < 0.03 {
            continue;
        }
        let color = from.map(|v| v as f32 / 255.0);
        let a = finish(m, e, if e > 0.0 { fit.at(x, y) } else { [0.0; 4] }, color);
        if a == 0.0 {
            continue;
        }
        to[..3].copy_from_slice(from);
        if a < 1.0 {
            // Light from the old background shines through a soft edge. Take it out:
            // "Approximate Fast Foreground Colour Estimation", Forte.
            let n = around.at(x, y);
            for c in 0..3 {
                let v = n[c] + a * (color[c] - a * n[c] - (1.0 - a) * n[c + 3]);
                to[c] = (v.clamp(0.0, 1.0) * 255.0 + 0.5) as u8;
            }
        }
        to[3] = (a * 255.0 + 0.5) as u8;
        if picture.channels == 4 {
            to[3] = (to[3] as u32 * picture.data[i * 4 + 3] as u32 / 255) as u8;
        }
    }
    Ok(picture.with_pixels(picture.width, picture.height, 4, out))
}

/// The smallest rectangle around everything that can be seen: x, y, width, height.
pub fn bounds(picture: &Picture) -> [u32; 4] {
    let width = picture.width as usize;
    let (mut left, mut top, mut right, mut bottom) = (width, usize::MAX, 0, 0);
    if picture.channels == 4 {
        for (y, line) in picture.data.chunks_exact(width * 4).enumerate() {
            let seen = |p: &[u8; 4]| p[3] > 8;
            let pixels = line.as_chunks::<4>().0;
            if let Some(first) = pixels.iter().position(seen) {
                left = left.min(first);
                right = right.max(pixels.iter().rposition(seen).unwrap() + 1);
                top = top.min(y);
                bottom = y + 1;
            }
        }
    }
    if right == 0 { [0, 0, picture.width, picture.height] } else { [left as u32, top as u32, (right - left) as u32, (bottom - top) as u32] }
}

/// Corrections painted by hand. `original` is the picture before the background was
/// taken out, in the same size. Each stroke is a list of numbers: 1 to bring the
/// original back or 0 to erase, the radius of the brush, how many points follow, and
/// the points as x and y. Everything is measured in widths of the picture, so strokes
/// painted on a small preview fit the full size.
///
/// src/lib/image/retouch.ts does the same for the preview. Change them together.
pub fn retouch(cut: &Picture, original: &Picture, strokes: &[f32]) -> Result<Picture> {
    if (cut.width, cut.height) != (original.width, original.height) {
        return Err("The pictures have different sizes.".into());
    }
    let mut out = cut.with_pixels(cut.width, cut.height, 4, cut.to_rgba());
    let (width, height) = (cut.width as usize, cut.height as usize);
    let unit = cut.width as f32;
    let mut rest = strokes;
    while let [mode, radius, count, tail @ ..] = rest {
        let (points, later) = tail.split_at_checked(*count as usize * 2).ok_or("A stroke is not complete.")?;
        rest = later;
        let points: Vec<[f32; 2]> = points.as_chunks::<2>().0.iter().map(|p| [p[0] * unit, p[1] * unit]).collect();
        let radius = (radius * unit).max(0.5);
        let soft = (radius * SOFT).max(1.0);
        if points.is_empty() || points.iter().flatten().any(|v| !v.is_finite()) || !radius.is_finite() {
            continue;
        }
        // Only the rectangle that the stroke can touch.
        let span = |axis: usize, most: usize| {
            let (low, high) = points.iter().fold((f32::MAX, f32::MIN), |(l, h), p| (l.min(p[axis]), h.max(p[axis])));
            ((low - radius).floor().max(0.0) as usize).min(most)..((high + radius).ceil().max(0.0) as usize + 1).min(most)
        };
        let (across, down) = (span(0, width), span(1, height));
        if across.is_empty() || down.is_empty() {
            continue;
        }
        // A stroke that crosses itself still counts once, so its edge stays soft.
        let mut cover = vec![0f32; across.len() * down.len()];
        for i in 0..points.len() {
            let (from, to) = (points[i.saturating_sub(1)], points[i]);
            let part = |axis: usize, all: &std::ops::Range<usize>| {
                let low = (from[axis].min(to[axis]) - radius).floor().max(0.0) as usize;
                let high = (from[axis].max(to[axis]) + radius).ceil().max(0.0) as usize + 1;
                low.max(all.start)..high.min(all.end)
            };
            let (dx, dy) = (to[0] - from[0], to[1] - from[1]);
            let length = dx * dx + dy * dy;
            for y in part(1, &down) {
                for x in part(0, &across) {
                    let (px, py) = (x as f32 + 0.5 - from[0], y as f32 + 0.5 - from[1]);
                    let along = if length > 0.0 { ((px * dx + py * dy) / length).clamp(0.0, 1.0) } else { 0.0 };
                    let (ex, ey) = (px - along * dx, py - along * dy);
                    let far = (ex * ex + ey * ey).sqrt();
                    let c = &mut cover[(y - down.start) * across.len() + x - across.start];
                    *c = c.max(((radius - far) / soft).clamp(0.0, 1.0));
                }
            }
        }
        for (y, line) in down.clone().zip(cover.chunks_exact(across.len())) {
            for (x, &c) in across.clone().zip(line) {
                if c == 0.0 {
                    continue;
                }
                let at = y * width + x;
                let p = &mut out.data[at * 4..][..4];
                let alpha = p[3] as f32;
                if *mode == 0.0 {
                    p[3] = (alpha * (1.0 - c) + 0.5) as u8;
                    continue;
                }
                let o = &original.data[at * original.channels..][..original.channels];
                let full = if original.channels == 4 { o[3] as f32 } else { 255.0 };
                // Where nothing was left, the old color means nothing.
                let mix = if alpha == 0.0 { 1.0 } else { c };
                for i in 0..3 {
                    p[i] = (p[i] as f32 + (o[i] as f32 - p[i] as f32) * mix + 0.5) as u8;
                }
                p[3] = (alpha + (full - alpha).max(0.0) * c + 0.5) as u8;
            }
        }
    }
    Ok(out)
}

/// Part of the brush, from its edge inward, that fades out.
const SOFT: f32 = 0.2;
