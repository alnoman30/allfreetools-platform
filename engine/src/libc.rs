//! The few C functions that the WebP library expects from a system. The browser
//! has no C library, so they are written here. Headers: `../c/include`.

use std::alloc::{Layout, alloc, alloc_zeroed, dealloc};
use std::ffi::{c_int, c_void};

/// Each block starts with its own size, because `free` is not told it.
const HEAD: usize = 16;

fn layout(size: usize) -> Option<Layout> {
    Layout::from_size_align(size.checked_add(HEAD)?, HEAD).ok()
}

unsafe fn finish(block: *mut u8, size: usize) -> *mut c_void {
    if block.is_null() {
        return std::ptr::null_mut();
    }
    unsafe {
        block.cast::<usize>().write(size);
        block.add(HEAD).cast()
    }
}

#[unsafe(no_mangle)]
unsafe extern "C" fn malloc(size: usize) -> *mut c_void {
    layout(size).map_or(std::ptr::null_mut(), |l| unsafe { finish(alloc(l), size) })
}

#[unsafe(no_mangle)]
unsafe extern "C" fn calloc(count: usize, size: usize) -> *mut c_void {
    let Some(size) = count.checked_mul(size) else { return std::ptr::null_mut() };
    layout(size).map_or(std::ptr::null_mut(), |l| unsafe { finish(alloc_zeroed(l), size) })
}

#[unsafe(no_mangle)]
unsafe extern "C" fn free(at: *mut c_void) {
    if at.is_null() {
        return;
    }
    unsafe {
        let block = at.cast::<u8>().sub(HEAD);
        let size = block.cast::<usize>().read();
        dealloc(block, Layout::from_size_align_unchecked(size + HEAD, HEAD));
    }
}

#[unsafe(no_mangle)]
unsafe extern "C" fn qsort(base: *mut c_void, count: usize, size: usize, compare: extern "C" fn(*const c_void, *const c_void) -> c_int) {
    if count < 2 || size == 0 {
        return;
    }
    unsafe {
        let bytes = std::slice::from_raw_parts_mut(base.cast::<u8>(), count * size);
        let copy = bytes.to_vec();
        let mut order: Vec<&[u8]> = copy.chunks_exact(size).collect();
        order.sort_by(|a, b| compare(a.as_ptr().cast(), b.as_ptr().cast()).cmp(&0));
        for (to, from) in bytes.chunks_exact_mut(size).zip(order) {
            to.copy_from_slice(from);
        }
    }
}

#[unsafe(no_mangle)]
extern "C" fn abort() -> ! {
    std::process::abort()
}

#[unsafe(no_mangle)]
extern "C" fn pow(x: f64, y: f64) -> f64 {
    libm::pow(x, y)
}

#[unsafe(no_mangle)]
extern "C" fn log(x: f64) -> f64 {
    libm::log(x)
}

#[unsafe(no_mangle)]
extern "C" fn log2(x: f64) -> f64 {
    libm::log2(x)
}

#[unsafe(no_mangle)]
extern "C" fn exp(x: f64) -> f64 {
    libm::exp(x)
}
