// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

// Side-by-Side IEEE-754 binary32 Thermal-Acoustic Stencil at 288 K vs Shifted Origin (u = T - 288 K).
// Sub-half-ulp whispers (1e-5 K < 1/65536 K) stagnate identically in naive_curr while propagating cleanly in shifted_curr.

struct WaveParams {
  width: u32,
  height: u32,
  c2: f32,
  damp: f32,
}

@group(0) @binding(0) var<uniform> params: WaveParams;
@group(0) @binding(1) var<storage, read> naive_curr: array<f32>;
@group(0) @binding(2) var<storage, read> naive_prev: array<f32>;
@group(0) @binding(3) var<storage, read_write> naive_next: array<f32>;
@group(0) @binding(4) var<storage, read> shifted_curr: array<f32>;
@group(0) @binding(5) var<storage, read> shifted_prev: array<f32>;
@group(0) @binding(6) var<storage, read_write> shifted_next: array<f32>;

@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let x = gid.x;
  let y = gid.y;
  if (x >= params.width || y >= params.height) {
    return;
  }

  let idx = y * params.width + x;
  if (x == 0u || y == 0u || x == params.width - 1u || y == params.height - 1u) {
    naive_next[idx] = 288.0;
    shifted_next[idx] = 0.0;
    return;
  }

  let tc = naive_curr[idx];
  let tp = naive_prev[idx];
  let lap_n = (naive_curr[idx - 1u] - tc) + (naive_curr[idx + 1u] - tc)
            + (naive_curr[idx - params.width] - tc) + (naive_curr[idx + params.width] - tc);
  naive_next[idx] = (tc + (tc - tp) * params.damp) + params.c2 * lap_n;

  let uc = shifted_curr[idx];
  let up = shifted_prev[idx];
  let lap_s = (shifted_curr[idx - 1u] - uc) + (shifted_curr[idx + 1u] - uc)
            + (shifted_curr[idx - params.width] - uc) + (shifted_curr[idx + params.width] - uc);
  shifted_next[idx] = (uc + (uc - up) * params.damp) + params.c2 * lap_s;
}
