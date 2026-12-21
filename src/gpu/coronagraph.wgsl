// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

// Finite-Bit Coronagraph Direct Fraunhofer Focal-Plane Diffraction Shader.
// Evaluates log10 normalized focal intensity for B-bit quantized pupil phase masks.

struct CoronagraphParams {
  size: u32,
  unocculted_peak: f32,
  pad0: u32,
  pad1: u32,
}

@group(0) @binding(0) var<uniform> params: CoronagraphParams;
@group(0) @binding(1) var<storage, read> pupil_re: array<f32>;
@group(0) @binding(2) var<storage, read> pupil_im: array<f32>;
@group(0) @binding(3) var<storage, read_write> focal_intensity: array<f32>;

const TWO_PI: f32 = 6.283185307179586;

@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let n = params.size;
  if (gid.x >= n || gid.y >= n) {
    return;
  }

  let half = f32(n) * 0.5;
  let fx = f32(gid.x) - half;
  let fy = f32(gid.y) - half;
  let inv_n = 1.0 / f32(n);

  var acc_re: f32 = 0.0;
  var acc_im: f32 = 0.0;

  for (var py: u32 = 0u; py < n; py = py + 1u) {
    let row = py * n;
    let y_term = fy * f32(py);
    for (var px: u32 = 0u; px < n; px = px + 1u) {
      let idx = row + px;
      let pr = pupil_re[idx];
      let pi = pupil_im[idx];
      if (pr != 0.0 || pi != 0.0) {
        let ang = -TWO_PI * (fx * f32(px) + y_term) * inv_n;
        let c = cos(ang);
        let s = sin(ang);
        acc_re = acc_re + (pr * c - pi * s);
        acc_im = acc_im + (pr * s + pi * c);
      }
    }
  }

  let out_idx = gid.y * n + gid.x;
  focal_intensity[out_idx] = (acc_re * acc_re + acc_im * acc_im) / max(params.unocculted_peak, 1e-12);
}
