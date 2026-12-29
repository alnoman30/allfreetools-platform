use image_engine::{Picture, compress::*, decode, encode, exif, palette, quality, resize::resize};

/// A picture with smooth, busy and flat parts, and optionally see-through ones.
fn scene(width: u32, height: u32, channels: usize) -> Picture {
    let mut data = Vec::new();
    for y in 0..height {
        for x in 0..width {
            let noise = ((x * 7919 + y * 104_729) % 251) as u8;
            let p = if x < width / 3 { [(x * 255 / width) as u8, (y * 255 / height) as u8, 90] } else if y < height / 2 { [noise, noise / 2, 200 - noise / 3] } else { [240, 240, 235] };
            data.extend_from_slice(&p);
            if channels == 4 {
                data.push(if (x / 20 + y / 20) % 3 == 0 { (x % 256) as u8 } else { 255 });
            }
        }
    }
    Picture::new(width, height, channels, data).unwrap()
}

fn open(bytes: &[u8]) -> Picture {
    decode::decode(bytes, 1 << 30).unwrap()
}

const SAME: encode::Keep = encode::Keep { exif: false };

#[test]
fn exact_formats_return_every_pixel() {
    for channels in [3, 4] {
        let p = scene(213, 157, channels);
        for effort in 0..3 {
            let back = open(&encode::png(&p, effort, SAME).unwrap());
            assert_eq!((back.width, back.height), (213, 157));
            for (a, b) in p.to_rgba().chunks(4).zip(back.to_rgba().chunks(4)) {
                assert!(a == b || (a[3] == 0 && b[3] == 0));
            }
        }
        let back = open(&encode::webp_lossless(&p, SAME).unwrap());
        for (a, b) in p.to_rgba().chunks(4).zip(back.to_rgba().chunks(4)) {
            assert!(a == b || (a[3] == 0 && b[3] == 0));
        }
    }
}

#[test]
fn turning_four_times_changes_nothing() {
    let p = scene(70, 41, 3);
    for turn in [6, 8] {
        let mut q = p.clone();
        for _ in 0..4 {
            q = q.orient(turn);
        }
        assert_eq!(q.data, p.data);
    }
    for twice in [2, 3, 4, 5, 7] {
        assert_eq!(p.clone().orient(twice).orient(twice).data, p.data, "orientation {twice}");
    }
    let right = p.clone().orient(6);
    assert_eq!((right.width, right.height), (41, 70));
    // The top left corner moves to the top right.
    assert_eq!(right.data[40 * 3..41 * 3], p.data[..3]);
}

#[test]
fn file_sizes_are_respected() {
    for channels in [3, 4] {
        let p = scene(900, 700, channels);
        for format in [Format::Jpeg, Format::Png, Format::Webp] {
            for limit in [9_000, 40_000, 150_000] {
                let out = compress(&p, &Settings { format, goal: Goal::Bytes(limit), keep: SAME, background: [255; 3] }).unwrap();
                assert!(out.bytes.len() <= limit, "{format:?} {limit}: {}", out.bytes.len());
                let back = open(&out.bytes);
                assert_eq!((back.width, back.height), (out.width, out.height));
            }
        }
    }
}

#[test]
fn a_higher_goal_looks_better() {
    let p = scene(800, 600, 3);
    for format in [Format::Jpeg, Format::Webp] {
        let look = |goal| {
            let out = compress(&p, &Settings { format, goal: Goal::Look(goal), keep: SAME, background: [255; 3] }).unwrap();
            (quality::score(&p, &open(&out.bytes)), out.bytes.len())
        };
        let (low, high) = (look(55.0), look(85.0));
        // Flat drawings may come out exact in both cases, when that is smallest.
        assert!(low.0 <= high.0 && low.1 <= high.1, "{format:?} {low:?} {high:?}");
        assert!(format == Format::Webp || low.1 < high.1);
    }
}

#[test]
fn colors_are_reduced_without_losing_transparency() {
    let p = scene(300, 200, 4);
    let r = palette::reduce(&p, 256, 1.0);
    assert!(r.palette.len() <= 256);
    let back = r.to_rgba();
    for (a, b) in p.data.chunks(4).zip(back.chunks(4)) {
        assert!(a[3] != 0 || b[3] == 0);
        assert!((a[3] as i32 - b[3] as i32).abs() < 60);
    }
    // Few colors survive exactly.
    let flat = Picture::new(64, 1, 3, (0..64u8).flat_map(|i| [i / 8 * 30, 10, 200 - i / 16 * 20]).collect()).unwrap();
    let back = palette::reduce(&flat, 256, 1.0).to_rgba();
    assert!(flat.to_rgba().iter().zip(&back).all(|(a, b)| a.abs_diff(*b) <= 1));
}

#[test]
fn metadata_goes_and_rotation_stays() {
    let mut p = scene(64, 48, 3);
    // Little-endian TIFF with one entry: orientation 6.
    p.exif = Some(b"II*\0\x08\0\0\0\x01\0\x12\x01\x03\0\x01\0\0\0\x06\0\0\0\0\0\0\0".to_vec());
    assert_eq!(exif::orientation(p.exif.as_ref().unwrap()), 6);
    let with = encode::jpeg(&p, 85, true, encode::Keep { exif: true }).unwrap();
    let turned = open(&with);
    assert_eq!((turned.width, turned.height, turned.source.orientation), (48, 64, 6));
    let clean = encode::strip(&with, 6).unwrap();
    assert!(!clean.windows(4).any(|w| w == b"II*\0"));
    let back = open(&clean);
    assert_eq!((back.width, back.height), (48, 64));
    assert_eq!(back.data, turned.data);
    let plain = open(&encode::strip(&with, 1).unwrap());
    assert_eq!((plain.width, plain.height), (64, 48));
}

#[test]
fn edits_keep_to_the_picture() {
    let p = scene(50, 40, 3);
    assert!(p.crop(40, 0, 11, 5).is_err());
    assert!(p.crop(u32::MAX, 0, 2, 2).is_err());
    let c = p.crop(10, 5, 20, 30).unwrap();
    assert_eq!(c.data[..3], p.data[(5 * 50 + 10) * 3..][..3]);
    let mut o = p.clone();
    o.overlay(&[255, 0, 0, 255].repeat(400), 20, 20, -10, 30).unwrap();
    assert_eq!(o.data[(39 * 50) * 3..][..3], [255, 0, 0]);
    assert_eq!(o.data[(39 * 50 + 10) * 3..][..3], p.data[(39 * 50 + 10) * 3..][..3]);
    assert_eq!(p.pad(60, 60, [1, 2, 3, 255]).unwrap().data[..3], [1, 2, 3]);
    assert_eq!(p.pad(60, 60, [0; 4]).unwrap().channels, 4);
}

#[test]
fn resizing_keeps_brightness() {
    for channels in [3, 4] {
        let gray = Picture::new(400, 300, channels, vec![130; 400 * 300 * channels]).unwrap();
        for (w, h) in [(100, 75), (37, 211), (900, 500), (1, 1)] {
            let r = resize(&gray, w, h).unwrap();
            assert_eq!((r.width, r.height, r.data.len()), (w, h, (w * h) as usize * channels));
            assert!(r.data.iter().all(|v| v.abs_diff(130) <= 1));
        }
    }
}

#[test]
fn broken_files_give_an_error() {
    let good = [encode::jpeg(&scene(90, 90, 3), 80, true, SAME).unwrap(), encode::png(&scene(90, 90, 4), 1, SAME).unwrap(), encode::webp(&scene(90, 90, 4), 80.0, 2, SAME).unwrap()];
    for file in &good {
        for cut in [0, 3, 12, 40, file.len() / 2] {
            let _ = decode::decode(&file[..cut], 1 << 24);
        }
        for i in 0..400 {
            let mut bad = file.clone();
            let at = (i * 7919) % bad.len();
            bad[at] ^= 1 << (i % 8);
            let _ = decode::decode(&bad, 1 << 24);
            let _ = encode::strip(&bad, 1);
        }
        assert_eq!(decode::decode(file, 100).unwrap_err(), "too-large");
    }
    assert_eq!(decode::decode(b"hello there, not a picture", 1 << 24).unwrap_err(), "unsupported");
}

/// A red disc on a noisy green field, and a mask that is off by a few pixels, as the
/// network's masks are.
#[test]
fn the_subject_comes_out_with_its_own_colors() {
    use image_engine::matte;
    let (width, height) = (600u32, 400u32);
    let distance = |x: f32, y: f32| ((x - 300.0).powi(2) + (y - 200.0).powi(2)).sqrt();
    let mut data = Vec::new();
    for y in 0..height {
        for x in 0..width {
            // The edge of the disc is three pixels soft.
            let a = ((120.0 - distance(x as f32, y as f32)) / 3.0).clamp(0.0, 1.0);
            let green = 150.0 + ((x * 31 + y * 17) % 40) as f32;
            data.extend_from_slice(&[(220.0 * a + 20.0 * (1.0 - a)) as u8, (30.0 * a + green * (1.0 - a)) as u8, (30.0 * a + 40.0 * (1.0 - a)) as u8]);
        }
    }
    let picture = Picture::new(width, height, 3, data).unwrap();
    let place = |i: usize| ((i % matte::SIDE) as f32 / 1024.0 * 600.0, (i / matte::SIDE) as f32 / 1024.0 * 400.0);
    let mask: Vec<f32> = (0..matte::SIDE * matte::SIDE).map(|i| place(i)).map(|(x, y)| ((121.0 - distance(x, y)) / 4.0).clamp(0.0, 1.0)).collect();
    let cut = matte::cut(&picture, &mask).unwrap();
    for (i, p) in cut.data.as_chunks::<4>().0.iter().enumerate() {
        let d = distance((i % 600) as f32, (i / 600) as f32);
        if d < 114.0 {
            assert_eq!(p, &[220, 30, 30, 255]);
        } else if d > 124.0 {
            assert_eq!(p[3], 0);
        } else if p[3] > 40 {
            assert!(p[0] > p[1] + 60, "green is left at {d}: {p:?}");
        }
    }
    let [x, y, w, h] = matte::bounds(&cut);
    assert!((178..=183).contains(&x) && (78..=83).contains(&y) && (234..=244).contains(&w) && (234..=244).contains(&h));
    assert_eq!(matte::cut(&picture, &vec![0.02; 1024 * 1024]).unwrap_err(), "no-subject");
    assert_eq!(matte::input(&picture).unwrap().len(), 3 * 1024 * 1024);
}

#[test]
fn blending_and_bleeding() {
    let (a, b) = (scene(50, 40, 3), scene(50, 40, 4));
    assert_eq!(a.blend(&b, 1.0).unwrap().data.as_chunks::<4>().0.iter().map(|p| [p[0], p[1], p[2]]).collect::<Vec<_>>().concat(), a.data);
    assert_eq!(a.blend(&b, 0.0).unwrap().data, b.data);
    // One red dot on see-through black.
    let mut data = vec![0; 9 * 9 * 4];
    data[40 * 4..41 * 4].copy_from_slice(&[200, 10, 10, 255]);
    let spread = Picture::new(9, 9, 4, data).unwrap().bleed();
    assert!(spread.data.as_chunks::<4>().0.iter().enumerate().all(|(i, p)| p[..3] == [200, 10, 10] && (p[3] == 255) == (i == 40)));
}

#[test]
fn strokes_bring_back_and_erase() {
    use image_engine::matte;
    let original = scene(200, 100, 3);
    // The left half is cut away.
    let mut cut = original.to_rgba();
    for (i, p) in cut.as_chunks_mut::<4>().0.iter_mut().enumerate() {
        if i % 200 < 100 {
            *p = [0, 0, 0, 0];
        }
    }
    let cut = Picture::new(200, 100, 4, cut).unwrap();
    // Back at the left, away at the right. Sizes are in widths of the picture.
    let strokes = [1.0, 0.1, 2.0, 0.2, 0.25, 0.3, 0.25, 0.0, 0.1, 1.0, 0.8, 0.25];
    let out = matte::retouch(&cut, &original, &strokes).unwrap();
    let at = |p: &Picture, x: usize, y: usize| p.data[(y * 200 + x) * 4..][..4].to_vec();
    let color = |x: usize, y: usize| [&original.data[(y * 200 + x) * 3..][..3], &[255]].concat();
    assert_eq!(at(&out, 50, 50), color(50, 50));
    assert_eq!(at(&out, 40, 40), color(40, 40));
    assert_eq!(at(&out, 50, 80)[3], 0);
    assert_eq!(at(&out, 160, 50)[3], 0);
    assert_eq!(at(&out, 160, 80), color(160, 80));
    // Soft at the rim, and nothing outside the brush.
    assert!((1..255).contains(&at(&out, 50, 32)[3]), "{:?}", at(&out, 50, 32));
    assert_eq!(at(&out, 120, 10), color(120, 10));
    // Nothing painted, partly outside the picture, and a list that is cut short.
    assert_eq!(matte::retouch(&cut, &original, &[]).unwrap().data, cut.data);
    assert!(matte::retouch(&cut, &original, &[0.0, 0.3, 1.0, -0.1, 2.0]).is_ok());
    assert!(matte::retouch(&cut, &original, &[1.0, 0.1, 5.0, 0.1]).is_err());
}
