use wasm_bindgen::prelude::*;

use crate::Network;

#[wasm_bindgen]
pub struct Upscaler(Network);

#[wasm_bindgen]
impl Upscaler {
    #[wasm_bindgen(constructor)]
    pub fn new(weights: &[u8]) -> Result<Upscaler, String> {
        Network::new(weights).map(Upscaler).ok_or_else(|| "The weights are not complete.".into())
    }
    /// See `Network::run`.
    pub fn run(&mut self, rgba: &[u8], width: usize, height: usize, scale: usize) -> Vec<u8> {
        self.0.run(rgba, width, height, scale)
    }
}

/// Pixels to add on every side of a part.
#[wasm_bindgen]
pub fn edge() -> usize {
    crate::EDGE
}
