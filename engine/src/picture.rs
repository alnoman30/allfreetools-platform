//! Pixels in memory, and the edits that move whole pixels around.

use crate::Result;

/// What we learned about the file a picture came from.
#[derive(Clone, Default, Debug)]
pub struct Source {
    /// "jpeg", "png", "webp" or "heic". Empty when the pixels came from elsewhere.
    pub format: &'static str,
    /// Estimated quality of a JPEG, 1 to 100.
    pub jpeg_quality: Option<u8>,
    /// Color is stored at half size, as most JPEG and all lossy WebP and HEIC files do.
    pub half_color: bool,
    /// How the pixels were stored before we turned them, as an EXIF number from 1 to 8.
    pub orientation: u8,
    /// The file holds an animation. Only its first frame is read.
    pub animated: bool,
}

/// 8-bit sRGB-like pixels, three bytes each, or four when something is transparent.
#[derive(Clone, Debug)]
pub struct Picture {
    pub width: u32,
    pub height: u32,
    pub channels: usize,
    pub data: Vec<u8>,
    /// Color profile, kept so that wide-color photos look the same afterwards.
    pub icc: Option<Vec<u8>>,
    /// Camera data, with the rotation already applied and cleared.
    pub exif: Option<Vec<u8>>,
    pub source: Source,
}

impl Picture {
    pub fn new(width: u32, height: u32, channels: usize, data: Vec<u8>) -> Result<Picture> {
        if width == 0 || height == 0 || data.len() != width as usize * height as usize * channels {
            return Err("The picture size does not match its data.".into());
        }
        Ok(Picture { width, height, channels, data, icc: None, exif: None, source: Source::default() })
    }

    /// Same details, other pixels.
    pub fn with_pixels(&self, width: u32, height: u32, channels: usize, data: Vec<u8>) -> Picture {
        Picture { width, height, channels, data, icc: self.icc.clone(), exif: self.exif.clone(), source: self.source.clone() }
    }

    fn row(&self) -> usize {
        self.width as usize * self.channels
    }

    /// Drops the fourth channel when every pixel is solid.
    pub fn drop_solid_alpha(mut self) -> Picture {
        if self.channels == 4 && self.data.as_chunks::<4>().0.iter().all(|p| p[3] == 255) {
            self.data = to_rgb(&self.data);
            self.channels = 3;
        }
        self
    }

    /// True when every pixel is gray.
    pub fn is_gray(&self) -> bool {
        self.data.chunks_exact(self.channels).all(|p| p[0] == p[1] && p[1] == p[2])
    }

    /// Puts the picture on a solid color. JPEG has no transparency.
    pub fn flatten(&self, color: [u8; 3]) -> Picture {
        if self.channels == 3 {
            return self.clone();
        }
        let mut out = Vec::with_capacity(self.data.len() / 4 * 3);
        for p in self.data.as_chunks::<4>().0 {
            let a = p[3] as u32;
            for i in 0..3 {
                out.push(((p[i] as u32 * a + color[i] as u32 * (255 - a) + 127) / 255) as u8);
            }
        }
        self.with_pixels(self.width, self.height, 3, out)
    }

    /// Gives see-through places the color of what is next to them. Files often store
    /// black there, which would show up as a dark rim after enlarging.
    pub fn bleed(&self) -> Picture {
        let mut out = self.clone();
        if self.channels == 4 {
            let (w, h) = (self.width as usize, self.height as usize);
            let mut known: Vec<bool> = self.data.as_chunks::<4>().0.iter().map(|p| p[3] > 0).collect();
            // One pixel further each time, as far as the enlarging looks.
            for _ in 0..12 {
                let before = known.clone();
                for i in (0..w * h).filter(|&i| !before[i]) {
                    let (x, y) = (i % w, i / w);
                    let near = [(x > 0).then(|| i - 1), (x + 1 < w).then_some(i + 1), (y > 0).then(|| i.wrapping_sub(w)), (y + 1 < h).then_some(i + w)];
                    if let Some(n) = near.into_iter().flatten().find(|&n| before[n]) {
                        out.data.copy_within(n * 4..n * 4 + 3, i * 4);
                        known[i] = true;
                    }
                }
            }
        }
        out
    }

    /// Mixes `amount` (0 to 1) of this picture with the rest of another one of the same
    /// size. Transparency comes from the other one.
    pub fn blend(&self, other: &Picture, amount: f32) -> Result<Picture> {
        if (self.width, self.height) != (other.width, other.height) {
            return Err("The pictures have different sizes.".into());
        }
        let part = (amount.clamp(0.0, 1.0) * 256.0) as u32;
        let mut out = other.clone();
        for (d, s) in out.data.chunks_exact_mut(other.channels).zip(self.data.chunks_exact(self.channels)) {
            for i in 0..3 {
                d[i] = ((s[i] as u32 * part + d[i] as u32 * (256 - part) + 128) >> 8) as u8;
            }
        }
        out.icc = self.icc.clone().or(out.icc);
        Ok(out)
    }

    pub fn crop(&self, x: u32, y: u32, width: u32, height: u32) -> Result<Picture> {
        if width == 0 || height == 0 || x.checked_add(width).is_none_or(|r| r > self.width) || y.checked_add(height).is_none_or(|b| b > self.height) {
            return Err("The crop is outside the picture.".into());
        }
        let (c, row, len) = (self.channels, self.row(), width as usize * self.channels);
        let mut out = Vec::with_capacity(len * height as usize);
        for line in y as usize..(y + height) as usize {
            let start = line * row + x as usize * c;
            out.extend_from_slice(&self.data[start..start + len]);
        }
        Ok(self.with_pixels(width, height, c, out))
    }

    /// Centers the picture on a larger sheet of one color.
    pub fn pad(&self, width: u32, height: u32, color: [u8; 4]) -> Result<Picture> {
        if width < self.width || height < self.height {
            return Err("The sheet is smaller than the picture.".into());
        }
        let channels = if color[3] == 255 && self.channels == 3 { 3 } else { 4 };
        let mut out = self.with_pixels(width, height, channels, color[..channels].repeat(width as usize * height as usize));
        let (left, top) = ((width - self.width) as usize / 2, (height - self.height) as usize / 2);
        if channels == self.channels && channels == 3 {
            for (y, line) in self.data.chunks_exact(self.row()).enumerate() {
                let at = ((top + y) * width as usize + left) * 3;
                out.data[at..at + line.len()].copy_from_slice(line);
            }
        } else {
            out.overlay(&self.to_rgba(), self.width, self.height, left as i32, top as i32)?;
        }
        Ok(out)
    }

    /// Applies one of the eight EXIF orientations.
    pub fn orient(self, orientation: u8) -> Picture {
        match self.channels {
            _ if !(2..=8).contains(&orientation) => self,
            3 => self.orient_pixels::<3>(orientation),
            _ => self.orient_pixels::<4>(orientation),
        }
    }

    fn orient_pixels<const C: usize>(mut self, orientation: u8) -> Picture {
        let (w, h) = (self.width as usize, self.height as usize);
        let src = self.data.as_chunks_mut::<C>().0;
        match orientation {
            2 => src.chunks_exact_mut(w).for_each(|r| r.reverse()),
            3 => src.reverse(),
            4 => {
                for y in 0..h / 2 {
                    let (top, bottom) = src.split_at_mut((h - 1 - y) * w);
                    top[y * w..(y + 1) * w].swap_with_slice(&mut bottom[..w]);
                }
            }
            _ => {
                // Width and height swap. Work in small blocks, which is several times
                // faster than walking whole columns through memory.
                const BLOCK: usize = 32;
                let mut out = vec![[0u8; C]; w * h];
                for by in (0..h).step_by(BLOCK) {
                    for bx in (0..w).step_by(BLOCK) {
                        for y in by..(by + BLOCK).min(h) {
                            for x in bx..(bx + BLOCK).min(w) {
                                let (nx, ny) = match orientation {
                                    5 => (y, x),
                                    6 => (h - 1 - y, x),
                                    7 => (h - 1 - y, w - 1 - x),
                                    _ => (y, w - 1 - x),
                                };
                                out[ny * h + nx] = src[y * w + x];
                            }
                        }
                    }
                }
                self.data = out.into_flattened();
                (self.width, self.height) = (h as u32, w as u32);
            }
        }
        self
    }

    /// Lays RGBA pixels over the picture. Parts outside the picture are ignored.
    pub fn overlay(&mut self, top: &[u8], width: u32, height: u32, left: i32, up: i32) -> Result<()> {
        if top.len() != width as usize * height as usize * 4 {
            return Err("The overlay size does not match its data.".into());
        }
        let c = self.channels;
        for y in 0..height as i64 {
            let ty = y + up as i64;
            if ty < 0 || ty >= self.height as i64 {
                continue;
            }
            for x in 0..width as i64 {
                let tx = x + left as i64;
                if tx < 0 || tx >= self.width as i64 {
                    continue;
                }
                let s = &top[(y as usize * width as usize + x as usize) * 4..][..4];
                let a = s[3] as u32;
                if a == 0 {
                    continue;
                }
                let d = &mut self.data[(ty as usize * self.width as usize + tx as usize) * c..][..c];
                let under = if c == 4 { d[3] as u32 } else { 255 };
                let total = a * 255 + under * (255 - a);
                for i in 0..3 {
                    let v = s[i] as u32 * a * 255 + d[i] as u32 * under * (255 - a);
                    d[i] = ((v + total / 2) / total) as u8;
                }
                if c == 4 {
                    d[3] = ((total + 127) / 255) as u8;
                }
            }
        }
        Ok(())
    }

    /// RGBA pixels, for a canvas.
    pub fn to_rgba(&self) -> Vec<u8> {
        if self.channels == 4 {
            return self.data.clone();
        }
        let mut out = Vec::with_capacity(self.data.len() / 3 * 4);
        for p in self.data.as_chunks::<3>().0 {
            out.extend_from_slice(&[p[0], p[1], p[2], 255]);
        }
        out
    }
}

pub fn to_rgb(rgba: &[u8]) -> Vec<u8> {
    let mut out = Vec::with_capacity(rgba.len() / 4 * 3);
    for p in rgba.as_chunks::<4>().0 {
        out.extend_from_slice(&p[..3]);
    }
    out
}
