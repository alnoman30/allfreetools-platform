//! Four numbers at a time. WebAssembly uses its 128-bit instructions, other machines
//! use plain arrays that the compiler turns into whatever they have.

#[cfg(target_arch = "wasm32")]
mod imp {
    use core::arch::wasm32::*;

    #[derive(Clone, Copy)]
    pub struct F4(v128);

    impl F4 {
        #[inline(always)]
        pub fn splat(v: f32) -> F4 {
            F4(f32x4_splat(v))
        }
        #[inline(always)]
        pub fn load(from: &[f32; 4]) -> F4 {
            // Safe: the array is exactly 16 bytes, and loads need no alignment.
            F4(unsafe { v128_load(from.as_ptr() as *const v128) })
        }
        #[inline(always)]
        pub fn store(self, to: &mut [f32; 4]) {
            unsafe { v128_store(to.as_mut_ptr() as *mut v128, self.0) }
        }
        #[inline(always)]
        pub fn add(self, o: F4) -> F4 {
            F4(f32x4_add(self.0, o.0))
        }
        #[inline(always)]
        pub fn sub(self, o: F4) -> F4 {
            F4(f32x4_sub(self.0, o.0))
        }
        #[inline(always)]
        pub fn mul(self, o: F4) -> F4 {
            F4(f32x4_mul(self.0, o.0))
        }
        /// `self + a * b`
        #[inline(always)]
        pub fn plus(self, a: F4, b: F4) -> F4 {
            #[cfg(target_feature = "relaxed-simd")]
            return F4(f32x4_relaxed_madd(a.0, b.0, self.0));
            #[cfg(not(target_feature = "relaxed-simd"))]
            return F4(f32x4_add(self.0, f32x4_mul(a.0, b.0)));
        }
        /// Keeps positive numbers, multiplies negative ones by `slope`.
        #[inline(always)]
        pub fn leak(self, slope: F4) -> F4 {
            let negative = f32x4_lt(self.0, f32x4_splat(0.0));
            F4(v128_bitselect(f32x4_mul(self.0, slope.0), self.0, negative))
        }
    }
}

#[cfg(not(target_arch = "wasm32"))]
mod imp {
    #[derive(Clone, Copy)]
    pub struct F4([f32; 4]);

    impl F4 {
        #[inline(always)]
        fn each(self, o: F4, f: impl Fn(f32, f32) -> f32) -> F4 {
            F4(std::array::from_fn(|i| f(self.0[i], o.0[i])))
        }
        #[inline(always)]
        pub fn splat(v: f32) -> F4 {
            F4([v; 4])
        }
        #[inline(always)]
        pub fn load(from: &[f32; 4]) -> F4 {
            F4(*from)
        }
        #[inline(always)]
        pub fn store(self, to: &mut [f32; 4]) {
            *to = self.0;
        }
        #[inline(always)]
        pub fn add(self, o: F4) -> F4 {
            self.each(o, |a, b| a + b)
        }
        #[inline(always)]
        pub fn sub(self, o: F4) -> F4 {
            self.each(o, |a, b| a - b)
        }
        #[inline(always)]
        pub fn mul(self, o: F4) -> F4 {
            self.each(o, |a, b| a * b)
        }
        /// `self + a * b`
        #[inline(always)]
        pub fn plus(self, a: F4, b: F4) -> F4 {
            self.add(a.mul(b))
        }
        /// Keeps positive numbers, multiplies negative ones by `slope`.
        #[inline(always)]
        pub fn leak(self, slope: F4) -> F4 {
            self.each(slope, |a, s| if a < 0.0 { a * s } else { a })
        }
    }
}

pub use imp::F4;
