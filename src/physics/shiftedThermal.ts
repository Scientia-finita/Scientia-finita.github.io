// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

/**
 * IEEE-754 binary32 Stagnation vs Constructive Shifted float32 ("A Whisper in Warm Air").
 * Every float32 operation uses Math.fround() on CPU to match GPU f32 bit-for-bit.
 */

export const AMBIENT_TEMP_K = 288.0;
export const WHISPER_DELTA_K = 0.00001; // 1e-5 K < half-ulp(288.0f32) = 1/65536 K ~= 1.5258789e-5 K
export const BINARY32_HALF_ULP_AT_288K = 1 / 65536;
export const BOLTZMANN_J_PER_K = 1.380649e-23;

export interface WhisperTelemetry {
  readonly step: number;
  readonly ambientK: number;
  readonly halfUlpK: number;
  readonly naiveRelError: number;
  readonly shiftedRelError: number;
  readonly naiveSurvivingPct: number;
  readonly naiveNonZeroSites: number;
  readonly shiftedNonZeroSites: number;
  readonly bitsErasedEstimate: number;
  readonly landauerHeatZjAt300K: number;
}

export class ShiftedWhisperSimulation {
  public readonly width: number;
  public readonly height: number;
  public readonly naiveTemp: Float32Array;
  public readonly naivePrev: Float32Array;
  public readonly shiftedU: Float32Array;
  public readonly shiftedPrev: Float32Array;
  public readonly refU64: Float64Array;
  public readonly refPrev64: Float64Array;
  private readonly nextNaive: Float32Array;
  private readonly nextShifted: Float32Array;
  private readonly nextRef64: Float64Array;
  private stepCount = 0;
  private totalInjectedBits = 0;

  public constructor(width: number = 96, height: number = 96) {
    this.width = width;
    this.height = height;
    const n = width * height;
    const t0 = Math.fround(AMBIENT_TEMP_K);

    this.naiveTemp = new Float32Array(n).fill(t0);
    this.naivePrev = new Float32Array(n).fill(t0);
    this.nextNaive = new Float32Array(n).fill(t0);

    this.shiftedU = new Float32Array(n);
    this.shiftedPrev = new Float32Array(n);
    this.nextShifted = new Float32Array(n);

    this.refU64 = new Float64Array(n);
    this.refPrev64 = new Float64Array(n);
    this.nextRef64 = new Float64Array(n);
  }

  public get steps(): number {
    return this.stepCount;
  }

  /**
   * Drops a smooth thermal-acoustic Gaussian ripple centered at normalized coordinates (nx, ny) in [0, 1]^2.
   */
  public dropRipple(nx: number, ny: number, amplitudeK: number = WHISPER_DELTA_K, radiusCells: number = 3.2): void {
    if (
      !Number.isFinite(nx) ||
      !Number.isFinite(ny) ||
      !Number.isFinite(amplitudeK) ||
      !Number.isFinite(radiusCells) ||
      radiusCells <= 0
    ) {
      return;
    }
    const clampedNx = Math.max(0, Math.min(1, nx));
    const clampedNy = Math.max(0, Math.min(1, ny));
    const cx = Math.max(2, Math.min(this.width - 3, Math.round(clampedNx * (this.width - 1))));
    const cy = Math.max(2, Math.min(this.height - 3, Math.round(clampedNy * (this.height - 1))));
    const inv2Sigma2 = 1 / (2 * radiusCells * radiusCells);
    const rBound = Math.ceil(radiusCells * 3);

    for (let dy = -rBound; dy <= rBound; dy++) {
      const y = cy + dy;
      if (y <= 0 || y >= this.height - 1) continue;
      for (let dx = -rBound; dx <= rBound; dx++) {
        const x = cx + dx;
        if (x <= 0 || x >= this.width - 1) continue;
        const d2 = dx * dx + dy * dy;
        const delta64 = amplitudeK * Math.exp(-d2 * inv2Sigma2);
        const delta32 = Math.fround(delta64);
        const idx = y * this.width + x;

        // Naive float32 adds directly onto 288.0f32: sub-half-ulp vanishes identically!
        const curNaive = this.naiveTemp[idx] ?? Math.fround(AMBIENT_TEMP_K);
        const addedNaive = Math.fround(curNaive + delta32);
        this.naiveTemp[idx] = addedNaive;
        this.naivePrev[idx] = Math.fround((this.naivePrev[idx] ?? Math.fround(AMBIENT_TEMP_K)) + delta32);

        // Shifted float32 adds onto perturbation u = T - 288.0 around 0.0f32: full 24-bit mantissa preserved!
        this.shiftedU[idx] = Math.fround((this.shiftedU[idx] ?? 0) + delta32);
        this.shiftedPrev[idx] = Math.fround((this.shiftedPrev[idx] ?? 0) + delta32);

        // Exact binary64 reference
        this.refU64[idx] = (this.refU64[idx] ?? 0) + delta64;
        this.refPrev64[idx] = (this.refPrev64[idx] ?? 0) + delta64;

        if (delta32 !== 0 && addedNaive === curNaive) {
          this.totalInjectedBits += 24;
        }
      }
    }
  }

  /**
   * Advances coupled thermal-acoustic wave/diffusion stencil in IEEE-754 binary32 vs shifted binary32 vs binary64.
   * When purely diffusive mode is requested (for the 200-step thermal benchmark check), waveWeight = 0.
   */
  public stepCpu(pureThermalDiffusion: boolean = false): void {
    const w = this.width;
    const h = this.height;
    const t0 = Math.fround(AMBIENT_TEMP_K);

    if (pureThermalDiffusion) {
      const alpha32 = Math.fround(0.18);
      const alpha64 = alpha32;
      for (let y = 1; y < h - 1; y++) {
        const row = y * w;
        for (let x = 1; x < w - 1; x++) {
          const idx = row + x;

          // Naive float32: T_next = T + alpha * (T_L + T_R + T_U + T_D - 4*T)
          const tc = this.naiveTemp[idx] ?? t0;
          const tl = this.naiveTemp[idx - 1] ?? t0;
          const tr = this.naiveTemp[idx + 1] ?? t0;
          const tu = this.naiveTemp[idx - w] ?? t0;
          const td = this.naiveTemp[idx + w] ?? t0;
          const lapNaive = Math.fround(
            Math.fround(Math.fround(tl + tr) + Math.fround(tu + td)) - Math.fround(Math.fround(4) * tc),
          );
          this.nextNaive[idx] = Math.fround(tc + Math.fround(alpha32 * lapNaive));

          // Shifted float32: u_next = u + alpha * (u_L + u_R + u_U + u_D - 4*u)
          const uc = this.shiftedU[idx] ?? 0;
          const ul = this.shiftedU[idx - 1] ?? 0;
          const ur = this.shiftedU[idx + 1] ?? 0;
          const uu = this.shiftedU[idx - w] ?? 0;
          const ud = this.shiftedU[idx + w] ?? 0;
          const lapShift = Math.fround(
            Math.fround(Math.fround(ul + ur) + Math.fround(uu + ud)) - Math.fround(Math.fround(4) * uc),
          );
          this.nextShifted[idx] = Math.fround(uc + Math.fround(alpha32 * lapShift));

          // Reference float64
          const rc = this.refU64[idx] ?? 0;
          const rl = this.refU64[idx - 1] ?? 0;
          const rr = this.refU64[idx + 1] ?? 0;
          const ru = this.refU64[idx - w] ?? 0;
          const rd = this.refU64[idx + w] ?? 0;
          this.nextRef64[idx] = rc + alpha64 * (rl + rr + ru + rd - 4 * rc);
        }
      }
      this.naivePrev.set(this.naiveTemp);
      this.naiveTemp.set(this.nextNaive);
      this.shiftedPrev.set(this.shiftedU);
      this.shiftedU.set(this.nextShifted);
      this.refPrev64.set(this.refU64);
      this.refU64.set(this.nextRef64);
      this.stepCount++;
      return;
    }

    // Damped thermal-acoustic ripple stencil for responsive visual wave propagation
    const c2_32 = Math.fround(0.22);
    const damp32 = Math.fround(0.994);
    const c2_64 = c2_32;
    const damp64 = damp32;

    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = row + x;

        // Naive float32 stored directly around T0 = 288.0f32
        const tc = this.naiveTemp[idx] ?? t0;
        const tp = this.naivePrev[idx] ?? t0;
        const tl = this.naiveTemp[idx - 1] ?? t0;
        const tr = this.naiveTemp[idx + 1] ?? t0;
        const tu = this.naiveTemp[idx - w] ?? t0;
        const td = this.naiveTemp[idx + w] ?? t0;
        const lapN = Math.fround(
          Math.fround(Math.fround(tl - tc) + Math.fround(tr - tc)) +
            Math.fround(Math.fround(tu - tc) + Math.fround(td - tc)),
        );
        const velN = Math.fround(Math.fround(tc - tp) * damp32);
        this.nextNaive[idx] = Math.fround(Math.fround(tc + velN) + Math.fround(c2_32 * lapN));

        // Shifted float32 stored as u = T - T0 around 0.0f32
        const uc = this.shiftedU[idx] ?? 0;
        const up = this.shiftedPrev[idx] ?? 0;
        const ul = this.shiftedU[idx - 1] ?? 0;
        const ur = this.shiftedU[idx + 1] ?? 0;
        const uu = this.shiftedU[idx - w] ?? 0;
        const ud = this.shiftedU[idx + w] ?? 0;
        const lapS = Math.fround(
          Math.fround(Math.fround(ul - uc) + Math.fround(ur - uc)) +
            Math.fround(Math.fround(uu - uc) + Math.fround(ud - uc)),
        );
        const velS = Math.fround(Math.fround(uc - up) * damp32);
        this.nextShifted[idx] = Math.fround(Math.fround(uc + velS) + Math.fround(c2_32 * lapS));

        // Reference float64
        const rc = this.refU64[idx] ?? 0;
        const rp = this.refPrev64[idx] ?? 0;
        const rl = this.refU64[idx - 1] ?? 0;
        const rr = this.refU64[idx + 1] ?? 0;
        const ru = this.refU64[idx - w] ?? 0;
        const rd = this.refU64[idx + w] ?? 0;
        const lapR = rl + rr + ru + rd - 4 * rc;
        this.nextRef64[idx] = rc + (rc - rp) * damp64 + c2_64 * lapR;
      }
    }

    this.naivePrev.set(this.naiveTemp);
    this.naiveTemp.set(this.nextNaive);

    this.shiftedPrev.set(this.shiftedU);
    this.shiftedU.set(this.nextShifted);

    this.refPrev64.set(this.refU64);
    this.refU64.set(this.nextRef64);

    this.stepCount++;
  }

  public syncFromGpu(naiveOut: Float32Array, shiftedOut: Float32Array): void {
    const w = this.width;
    const h = this.height;
    const c2_64 = Math.fround(0.22);
    const damp64 = Math.fround(0.994);
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = row + x;
        const rc = this.refU64[idx] ?? 0;
        const rp = this.refPrev64[idx] ?? 0;
        const lapR =
          (this.refU64[idx - 1] ?? 0) +
          (this.refU64[idx + 1] ?? 0) +
          (this.refU64[idx - w] ?? 0) +
          (this.refU64[idx + w] ?? 0) -
          4 * rc;
        this.nextRef64[idx] = rc + (rc - rp) * damp64 + c2_64 * lapR;
      }
    }
    this.naivePrev.set(this.naiveTemp);
    this.naiveTemp.set(naiveOut);
    this.shiftedPrev.set(this.shiftedU);
    this.shiftedU.set(shiftedOut);
    this.refPrev64.set(this.refU64);
    this.refU64.set(this.nextRef64);
    this.stepCount++;
  }

  public reset(): void {
    const t0 = Math.fround(AMBIENT_TEMP_K);
    this.naiveTemp.fill(t0);
    this.naivePrev.fill(t0);
    this.nextNaive.fill(t0);
    this.shiftedU.fill(0);
    this.shiftedPrev.fill(0);
    this.nextShifted.fill(0);
    this.refU64.fill(0);
    this.refPrev64.fill(0);
    this.nextRef64.fill(0);
    this.stepCount = 0;
    this.totalInjectedBits = 0;
  }

  public telemetry(): WhisperTelemetry {
    const t0 = Math.fround(AMBIENT_TEMP_K);
    let refNorm2 = 0;
    let naiveErr2 = 0;
    let shiftedErr2 = 0;
    let naiveEnergy = 0;
    let naiveNonZeroSites = 0;
    let shiftedNonZeroSites = 0;

    for (let i = 0; i < this.refU64.length; i++) {
      const r = this.refU64[i] ?? 0;
      const nPerturb = (this.naiveTemp[i] ?? t0) - AMBIENT_TEMP_K;
      const sPerturb = this.shiftedU[i] ?? 0;

      refNorm2 += r * r;
      naiveErr2 += (nPerturb - r) * (nPerturb - r);
      shiftedErr2 += (sPerturb - r) * (sPerturb - r);
      naiveEnergy += nPerturb * nPerturb;

      if (Math.abs(nPerturb) > 0) naiveNonZeroSites++;
      if (Math.abs(sPerturb) > 1e-12) shiftedNonZeroSites++;
    }

    const naiveRelError = refNorm2 > 0 ? Math.min(1.0, Math.sqrt(naiveErr2 / refNorm2)) : 0;
    const shiftedRelError = refNorm2 > 0 ? Math.sqrt(shiftedErr2 / refNorm2) : 0;
    const naiveSurvivingPct = refNorm2 > 0 ? Math.min(100, (naiveEnergy / refNorm2) * 100) : 100;
    const zjPerBit300K = BOLTZMANN_J_PER_K * 300 * Math.LN2 * 1e21;

    return {
      step: this.stepCount,
      ambientK: AMBIENT_TEMP_K,
      halfUlpK: BINARY32_HALF_ULP_AT_288K,
      naiveRelError,
      shiftedRelError,
      naiveSurvivingPct,
      naiveNonZeroSites,
      shiftedNonZeroSites,
      bitsErasedEstimate: this.totalInjectedBits,
      landauerHeatZjAt300K: this.totalInjectedBits * zjPerBit300K,
    };
  }
}
