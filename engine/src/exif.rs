//! Reads and clears the rotation flag in EXIF data (a small TIFF file).

const ORIENTATION: u16 = 0x0112;

/// Position of the orientation value, and whether numbers are little endian.
fn find(tiff: &[u8]) -> Option<(usize, bool)> {
    let little = match tiff.get(..4)? {
        [b'I', b'I', 42, 0] => true,
        [b'M', b'M', 0, 42] => false,
        _ => return None,
    };
    let u16_at = |i: usize| tiff.get(i..i + 2).map(|b| if little { u16::from_le_bytes([b[0], b[1]]) } else { u16::from_be_bytes([b[0], b[1]]) });
    let b = tiff.get(4..8)?;
    let ifd = (if little { u32::from_le_bytes([b[0], b[1], b[2], b[3]]) } else { u32::from_be_bytes([b[0], b[1], b[2], b[3]]) }) as usize;
    let count = u16_at(ifd)? as usize;
    (0..count).map(|i| ifd + 2 + i * 12).find(|&at| u16_at(at) == Some(ORIENTATION)).map(|at| (at + 8, little))
}

/// 1 to 8. A missing or broken value counts as 1, "as stored".
pub fn orientation(tiff: &[u8]) -> u8 {
    let Some((at, little)) = find(tiff) else { return 1 };
    let Some(b) = tiff.get(at..at + 2) else { return 1 };
    let value = if little { u16::from_le_bytes([b[0], b[1]]) } else { u16::from_be_bytes([b[0], b[1]]) };
    if (1..=8).contains(&value) { value as u8 } else { 1 }
}

/// The pixels are already turned, so the flag has to say so.
pub fn clear_orientation(tiff: &mut [u8]) {
    if let Some((at, little)) = find(tiff)
        && let Some(b) = tiff.get_mut(at..at + 2)
    {
        b.copy_from_slice(&if little { 1u16.to_le_bytes() } else { 1u16.to_be_bytes() });
    }
}

/// Some files keep an "Exif\0\0" prefix in front of the TIFF data.
pub fn strip_prefix(data: &[u8]) -> &[u8] {
    data.strip_prefix(b"Exif\0\0").unwrap_or(data)
}
