// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

// Exact 2D Margolus HPP Block Cellular Automaton Compute Shader (0 floats).
// Each thread updates one disjoint 2x2 toroidal block at parity shift in {0, 1}.

struct HppParams {
  width: u32,
  height: u32,
  shift: u32,
  pad: u32,
}

@group(0) @binding(0) var<uniform> params: HppParams;
@group(0) @binding(1) var<storage, read_write> cells: array<u32>;

const HPP_LUT: array<u32, 16> = array<u32, 16>(
  0u, 8u, 4u, 12u,
  2u, 10u, 9u, 14u,
  1u, 6u, 5u, 13u,
  3u, 11u, 7u, 15u
);

@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let blocks_x = params.width >> 1u;
  let blocks_y = params.height >> 1u;
  if (gid.x >= blocks_x || gid.y >= blocks_y) {
    return;
  }

  let x0 = (gid.x * 2u + params.shift) % params.width;
  let x1 = (x0 + 1u) % params.width;
  let y0 = (gid.y * 2u + params.shift) % params.height;
  let y1 = (y0 + 1u) % params.height;

  let i00 = y0 * params.width + x0;
  let i10 = y0 * params.width + x1;
  let i01 = y1 * params.width + x0;
  let i11 = y1 * params.width + x1;

  let b0 = cells[i00] & 1u;
  let b1 = cells[i10] & 1u;
  let b2 = cells[i01] & 1u;
  let b3 = cells[i11] & 1u;

  let mask = b0 | (b1 << 1u) | (b2 << 2u) | (b3 << 3u);
  let next_mask = HPP_LUT[mask];

  cells[i00] = next_mask & 1u;
  cells[i10] = (next_mask >> 1u) & 1u;
  cells[i01] = (next_mask >> 2u) & 1u;
  cells[i11] = (next_mask >> 3u) & 1u;
}
