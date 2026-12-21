// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

/**
 * Exact 2D Reversible Margolus HPP Block Cellular Automaton ("Perfume in a Room").
 * Zero floating-point operations in state evolution; exact involution and particle conservation.
 */

export const HPP_DEFAULT_WIDTH = 256;
export const HPP_DEFAULT_HEIGHT = 128;
export const HPP_TARGET_PARTICLES = 8258;
export const HPP_MACROCELL_SIZE = 8;

/**
 * 16-state Margolus 2x2 block lookup table.
 * Bit layout: bit0 = TL, bit1 = TR, bit2 = BL, bit3 = BR.
 * Free diagonal streaming swaps TL<->BR (bit0<->bit3) and TR<->BL (bit1<->bit2),
 * EXCEPT head-on 2-particle diagonal states 9 (TL+BR) and 6 (TR+BL), which scatter 90 degrees: 9 <-> 6.
 * Notice:
 * 1. Every entry preserves popcount (exact particle conservation).
 * 2. HPP_LUT[HPP_LUT[m]] === m for all m in 0..15 (exact self-inverse involution).
 */
export const HPP_BLOCK_LUT = new Uint8Array([
  0, // 0000 (0p) -> 0000
  8, // 0001 (1p: TL) -> 1000 (BR)
  4, // 0010 (1p: TR) -> 0100 (BL)
  12, // 0011 (2p: TL+TR) -> 1100 (BL+BR)
  2, // 0100 (1p: BL) -> 0010 (TR)
  10, // 0101 (2p: TL+BL) -> 1010 (TR+BR)
  9, // 0110 (2p: TR+BL head-on) -> 1001 (TL+BR scattered 90 deg)
  14, // 0111 (3p) -> 1110
  1, // 1000 (1p: BR) -> 0001 (TL)
  6, // 1001 (2p: TL+BR head-on) -> 0110 (TR+BL scattered 90 deg)
  5, // 1010 (2p: TR+BR) -> 0101 (TL+BL)
  13, // 1011 (3p) -> 1101
  3, // 1100 (2p: BL+BR) -> 0011 (TL+TR)
  11, // 1101 (3p) -> 1011
  7, // 1110 (3p) -> 0111
  15, // 1111 (4p) -> 1111
]);

const LOG2_CHOOSE_64: Float64Array = (() => {
  const table = new Float64Array(65);
  const log2Fact = new Float64Array(65);
  for (let i = 2; i <= 64; i++) {
    log2Fact[i] = (log2Fact[i - 1] ?? 0) + Math.log2(i);
  }
  const top = log2Fact[64] ?? 0;
  for (let k = 0; k <= 64; k++) {
    table[k] = top - (log2Fact[k] ?? 0) - (log2Fact[64 - k] ?? 0);
  }
  return table;
})();

export interface HppTelemetry {
  readonly step: number;
  readonly direction: 1 | -1;
  readonly totalParticles: number;
  readonly leftParticles: number;
  readonly vacuumParticles: number;
  readonly boltzmannBitsPerMacrocell: number;
  readonly hammingFromInitial: number;
  readonly butterflyApplied: boolean;
}

/**
 * Deterministic xorshift32 PRNG (integer-only) to populate the initial left perfume bottle
 * with exact particle count (8,258 particles in x < width/2, 0 particles in x >= width/2).
 */
export function createPerfumeBottleGrid(
  width: number = HPP_DEFAULT_WIDTH,
  height: number = HPP_DEFAULT_HEIGHT,
  targetParticles: number = HPP_TARGET_PARTICLES,
): Uint8Array {
  const grid = new Uint8Array(width * height);
  const halfW = width >>> 1;
  const leftCapacity = halfW * height;
  const clampedTarget = Math.min(targetParticles, leftCapacity);

  // Build candidate indices in the left half and Fisher-Yates shuffle deterministically
  const indices = new Uint32Array(leftCapacity);
  let cursor = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < halfW; x++) {
      indices[cursor] = y * width + x;
      cursor++;
    }
  }

  let state = 0x5f3759df >>> 0;
  for (let i = leftCapacity - 1; i > 0; i--) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const j = (state >>> 0) % (i + 1);
    const tmp = indices[i] ?? 0;
    indices[i] = indices[j] ?? 0;
    indices[j] = tmp;
  }

  for (let k = 0; k < clampedTarget; k++) {
    const idx = indices[k] ?? 0;
    grid[idx] = 1;
  }

  return grid;
}

export function stepMargolusCpu(
  grid: Uint8Array,
  width: number,
  height: number,
  parity: 0 | 1,
): void {
  const shift = parity;
  const blocksX = width >>> 1;
  const blocksY = height >>> 1;

  for (let by = 0; by < blocksY; by++) {
    const y0 = (by * 2 + shift) % height;
    const y1 = (y0 + 1) % height;
    const row0 = y0 * width;
    const row1 = y1 * width;

    for (let bx = 0; bx < blocksX; bx++) {
      const x0 = (bx * 2 + shift) % width;
      const x1 = (x0 + 1) % width;

      const i00 = row0 + x0;
      const i10 = row0 + x1;
      const i01 = row1 + x0;
      const i11 = row1 + x1;

      const b0 = grid[i00] ?? 0;
      const b1 = grid[i10] ?? 0;
      const b2 = grid[i01] ?? 0;
      const b3 = grid[i11] ?? 0;

      const mask = (b0 & 1) | ((b1 & 1) << 1) | ((b2 & 1) << 2) | ((b3 & 1) << 3);
      const next = HPP_BLOCK_LUT[mask] ?? mask;

      grid[i00] = next & 1;
      grid[i10] = (next >>> 1) & 1;
      grid[i01] = (next >>> 2) & 1;
      grid[i11] = (next >>> 3) & 1;
    }
  }
}

export function computeHppTelemetry(
  grid: Uint8Array,
  initialGrid: Uint8Array,
  width: number,
  height: number,
  step: number,
  direction: 1 | -1,
  butterflyApplied: boolean,
): HppTelemetry {
  const halfW = width >>> 1;
  let leftParticles = 0;
  let vacuumParticles = 0;
  let hammingFromInitial = 0;

  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const idx = row + x;
      const v = grid[idx] ?? 0;
      const initV = initialGrid[idx] ?? 0;
      if (v !== initV) {
        hammingFromInitial++;
      }
      if (v !== 0) {
        if (x < halfW) {
          leftParticles++;
        } else {
          vacuumParticles++;
        }
      }
    }
  }

  const macroX = Math.floor(width / HPP_MACROCELL_SIZE);
  const macroY = Math.floor(height / HPP_MACROCELL_SIZE);
  let boltzmannSum = 0;
  const totalMacrocells = macroX * macroY;

  for (let my = 0; my < macroY; my++) {
    for (let mx = 0; mx < macroX; mx++) {
      let count = 0;
      const baseY = my * HPP_MACROCELL_SIZE;
      const baseX = mx * HPP_MACROCELL_SIZE;
      for (let dy = 0; dy < HPP_MACROCELL_SIZE; dy++) {
        const r = (baseY + dy) * width + baseX;
        for (let dx = 0; dx < HPP_MACROCELL_SIZE; dx++) {
          count += grid[r + dx] ?? 0;
        }
      }
      boltzmannSum += LOG2_CHOOSE_64[count] ?? 0;
    }
  }

  return {
    step,
    direction,
    totalParticles: leftParticles + vacuumParticles,
    leftParticles,
    vacuumParticles,
    boltzmannBitsPerMacrocell: totalMacrocells > 0 ? boltzmannSum / totalMacrocells : 0,
    hammingFromInitial,
    butterflyApplied,
  };
}

export class HppGasSimulation {
  public readonly width: number;
  public readonly height: number;
  public readonly grid: Uint8Array;
  public readonly initialGrid: Uint8Array;
  private stepIndex = 0;
  private nextParity: 0 | 1 = 0;
  private dir: 1 | -1 = 1;
  private butterfly = false;

  public constructor(
    width: number = HPP_DEFAULT_WIDTH,
    height: number = HPP_DEFAULT_HEIGHT,
    targetParticles: number = HPP_TARGET_PARTICLES,
  ) {
    this.width = width;
    this.height = height;
    this.initialGrid = createPerfumeBottleGrid(width, height, targetParticles);
    this.grid = new Uint8Array(this.initialGrid);
  }

  public get stepCount(): number {
    return this.stepIndex;
  }

  public get direction(): 1 | -1 {
    return this.dir;
  }

  public get parityForNextStep(): 0 | 1 {
    return this.nextParity;
  }

  public get butterflyApplied(): boolean {
    return this.butterfly;
  }

  public advanceCpuStep(): void {
    stepMargolusCpu(this.grid, this.width, this.height, this.nextParity);
    this.nextParity = this.nextParity === 0 ? 1 : 0;
    this.stepIndex += this.dir;
  }

  public recordExternalGpuStep(updatedCells: Uint8Array): void {
    this.grid.set(updatedCells);
    this.nextParity = this.nextParity === 0 ? 1 : 0;
    this.stepIndex += this.dir;
  }

  public reverseTime(): void {
    this.dir = this.dir === 1 ? -1 : 1;
    // Toggle parity so the immediately preceding Margolus partition is inverted first
    this.nextParity = this.nextParity === 0 ? 1 : 0;
  }

  /**
   * Flips 1 adjacent occupied/empty pair (or single site) near the chamber interface.
   * Swapping one occupied cell with an empty neighbor alters exactly 1 particle's phase trajectory
   * while keeping total particle count strictly conserved at 8,258, or single-bit toggle when pureBitFlip=true.
   */
  public flipOneBit(pureBitFlip: boolean = false): void {
    const totalCells = this.width * this.height;
    if (totalCells < 2) return;
    this.butterfly = true;
    const centerRow = (this.height >>> 1) * this.width;
    if (pureBitFlip) {
      const rawIdx = centerRow + Math.max(0, (this.width >>> 1) - 2);
      const idx = ((rawIdx % totalCells) + totalCells) % totalCells;
      this.grid[idx] = (this.grid[idx] ?? 0) ^ 1;
      return;
    }
    // Find an active collision boundary pair near the center so particle count stays conserved
    const span = totalCells - 1;
    const rawStart = centerRow + (this.width >>> 1) - 4;
    const base = ((rawStart % span) + span) % span;
    for (let offset = 0; offset < span; offset++) {
      const idx = (base + offset) % span;
      const a = this.grid[idx] ?? 0;
      const b = this.grid[idx + 1] ?? 0;
      if (a !== b) {
        this.grid[idx] = b;
        this.grid[idx + 1] = a;
        return;
      }
    }
  }

  public reset(): void {
    this.grid.set(this.initialGrid);
    this.stepIndex = 0;
    this.nextParity = 0;
    this.dir = 1;
    this.butterfly = false;
  }

  public telemetry(): HppTelemetry {
    return computeHppTelemetry(
      this.grid,
      this.initialGrid,
      this.width,
      this.height,
      this.stepIndex,
      this.dir,
      this.butterfly,
    );
  }
}
