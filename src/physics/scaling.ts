// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

/**
 * Slab Cooling Scaling Explorer & CertifiedPredictor Safety Gate ("Double the Thickness, Four Times the Wait").
 * Compares Exact Robin-Fourier Physics, Naive Dimensional Fit (calibrated inside 1..3 mm),
 * and Dimensionless Pi-Model across 1..8 mm wall thickness.
 */

export const TRAIN_BOX_MIN_MM = 1.0;
export const TRAIN_BOX_MAX_MM = 3.0;
export const EVAL_MAX_MM = 8.0;

// Representative semi-crystalline polymer slab properties
const THERMAL_DIFFUSIVITY_MM2_S = 0.11; // alpha [mm^2 / s]
const THERMAL_CONDUCTIVITY_W_MK = 0.24; // k [W / (m * K)]
const CONVECTIVE_H_W_M2K = 480.0; // h [W / (m^2 * K)] (mould interface conductance)
const MELT_TEMP_C = 230.0;
const EJECT_TEMP_C = 95.0;

/**
 * Solves first three roots of zeta * tan(zeta) = Bi on ((n-1)*pi, (n-1)*pi + pi/2).
 */
export function solveRobinEigenvalues(biot: number, count: number = 3): number[] {
  const roots: number[] = [];
  const safeBi = Math.max(1e-7, biot);
  for (let n = 0; n < count; n++) {
    const left = n * Math.PI + 1e-12;
    const right = n * Math.PI + Math.PI / 2 - 1e-12;
    let lo = left;
    let hi = right;
    for (let iter = 0; iter < 60; iter++) {
      const mid = 0.5 * (lo + hi);
      const f = mid * Math.tan(mid) - safeBi;
      if (f < 0) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    roots.push(0.5 * (lo + hi));
  }
  return roots;
}

/**
 * Exact center-plane dimensionless temperature ratio Theta(Fo, Bi) for a symmetric slab of full thickness s
 * (half-thickness L = s / 2, Bi_half = h*(s/2)/k, Fo_half = alpha*t/(s/2)^2 = 4 * Fo_full).
 */
export function centerPlaneTheta(foFull: number, biFull: number): number {
  const biHalf = 0.5 * biFull;
  const foHalf = 4.0 * foFull;
  const roots = solveRobinEigenvalues(biHalf, 4);
  let sum = 0;
  for (const z of roots) {
    const amp = (4 * Math.sin(z)) / (2 * z + Math.sin(2 * z));
    sum += amp * Math.exp(-z * z * foHalf);
  }
  return Math.min(1.0, Math.max(0.0, sum));
}

export function exactRobinCoolingTimeSec(thicknessMm: number, mouldTempC: number): number {
  const sMeters = thicknessMm * 1e-3;
  const biFull = (CONVECTIVE_H_W_M2K * sMeters) / THERMAL_CONDUCTIVITY_W_MK;
  const dT0 = Math.max(10.0, MELT_TEMP_C - mouldTempC);
  const dTEject = Math.max(1.0, EJECT_TEMP_C - mouldTempC);
  const targetTheta = Math.min(0.95, Math.max(0.02, dTEject / dT0));

  let loFo = 0.0;
  let hiFo = 10.0;
  while (centerPlaneTheta(hiFo, biFull) > targetTheta && hiFo < 1e4) {
    hiFo *= 2.0;
  }
  for (let iter = 0; iter < 64; iter++) {
    const mid = 0.5 * (loFo + hiFo);
    if (centerPlaneTheta(mid, biFull) > targetTheta) {
      loFo = mid;
    } else {
      hiFo = mid;
    }
  }
  const foStar = 0.5 * (loFo + hiFo);
  return (foStar * thicknessMm * thicknessMm) / THERMAL_DIFFUSIVITY_MM2_S;
}

interface CalibratedModels {
  // Naive linear regression on raw [1, s, mouldTempC, s * mouldTempC] inside s in [1, 3] mm
  readonly naiveWeights: readonly [number, number, number, number];
  // Dimensionless Pi-surrogate: Fo_hat = c0 + c1 * (-ln Theta / zeta1(Bi)^2) + c2 * (1 / zeta1(Bi)^2)
  readonly piWeights: readonly [number, number, number];
}

function solveSmallLinearSystem(aIn: number[][], bIn: number[]): number[] {
  const n = bIn.length;
  const a = aIn.map((r) => [...r]);
  const b = [...bIn];

  for (let k = 0; k < n; k++) {
    let maxRow = k;
    let maxVal = Math.abs(a[k]?.[k] ?? 0);
    for (let i = k + 1; i < n; i++) {
      const v = Math.abs(a[i]?.[k] ?? 0);
      if (v > maxVal) {
        maxVal = v;
        maxRow = i;
      }
    }
    if (maxRow !== k) {
      const tmpRow = a[k];
      const selRow = a[maxRow];
      if (tmpRow && selRow) {
        a[k] = selRow;
        a[maxRow] = tmpRow;
      }
      const tb = b[k] ?? 0;
      b[k] = b[maxRow] ?? 0;
      b[maxRow] = tb;
    }

    const piv = a[k]?.[k] ?? 1;
    for (let i = k + 1; i < n; i++) {
      const factor = (a[i]?.[k] ?? 0) / piv;
      const rowI = a[i];
      const rowK = a[k];
      if (rowI && rowK) {
        for (let j = k; j < n; j++) {
          rowI[j] = (rowI[j] ?? 0) - factor * (rowK[j] ?? 0);
        }
      }
      b[i] = (b[i] ?? 0) - factor * (b[k] ?? 0);
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = b[i] ?? 0;
    for (let j = i + 1; j < n; j++) {
      sum -= (a[i]?.[j] ?? 0) * (x[j] ?? 0);
    }
    x[i] = sum / (a[i]?.[i] ?? 1);
  }
  return x;
}

function fitOls(features: number[][], targets: number[]): number[] {
  const p = features[0]?.length ?? 0;
  const ata: number[][] = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const atb: number[] = new Array<number>(p).fill(0);

  for (let i = 0; i < features.length; i++) {
    const row = features[i] ?? [];
    const y = targets[i] ?? 0;
    for (let r = 0; r < p; r++) {
      const xr = row[r] ?? 0;
      atb[r] = (atb[r] ?? 0) + xr * y;
      const ataRow = ata[r];
      if (ataRow) {
        for (let c = 0; c < p; c++) {
          ataRow[c] = (ataRow[c] ?? 0) + xr * (row[c] ?? 0);
        }
      }
    }
  }
  return solveSmallLinearSystem(ata, atb);
}

const CALIBRATED: CalibratedModels = (() => {
  const naiveX: number[][] = [];
  const naiveY: number[] = [];
  const piX: number[][] = [];
  const piY: number[] = [];

  // Fit strictly inside the factory training box s in [1.0, 3.0] mm, mouldTemp in [25, 75] C
  for (let s = TRAIN_BOX_MIN_MM; s <= TRAIN_BOX_MAX_MM + 1e-9; s += 0.25) {
    for (let tm = 25; tm <= 75; tm += 10) {
      const tExact = exactRobinCoolingTimeSec(s, tm);
      naiveX.push([1, s, tm, s * tm]);
      naiveY.push(tExact);

      const biFull = (CONVECTIVE_H_W_M2K * s * 1e-3) / THERMAL_CONDUCTIVITY_W_MK;
      const z1 = solveRobinEigenvalues(0.5 * biFull, 1)[0] ?? 1;
      const amp1 = (4 * Math.sin(z1)) / (2 * z1 + Math.sin(2 * z1));
      const theta = (EJECT_TEMP_C - tm) / (MELT_TEMP_C - tm);
      const foExact = (THERMAL_DIFFUSIVITY_MM2_S * tExact) / (s * s);

      const f1 = -Math.log(theta) / (4 * z1 * z1);
      const f2 = Math.log(amp1) / (4 * z1 * z1);
      piX.push([1, f1, f2]);
      piY.push(foExact);
    }
  }

  const nw = fitOls(naiveX, naiveY);
  const pw = fitOls(piX, piY);

  return {
    naiveWeights: [nw[0] ?? 0, nw[1] ?? 0, nw[2] ?? 0, nw[3] ?? 0],
    piWeights: [pw[0] ?? 0, pw[1] ?? 0, pw[2] ?? 0],
  };
})();

export interface ScalingComparisonPoint {
  readonly thicknessMm: number;
  readonly exactSec: number;
  readonly naiveSec: number;
  readonly piModelSec: number;
  readonly certifiedSec: number;
  readonly naiveRelErrorPct: number;
  readonly piRelErrorPct: number;
  readonly inTrainingBox: boolean;
  readonly gateMode: 'certified_surrogate' | 'exact_solver_fallback';
  readonly biotNumber: number;
  readonly fourierNumber: number;
}

export function evaluateCoolingPoint(thicknessMm: number, mouldTempC: number): ScalingComparisonPoint {
  const exactSec = exactRobinCoolingTimeSec(thicknessMm, mouldTempC);

  const [w0, w1, w2, w3] = CALIBRATED.naiveWeights;
  const rawPred = w0 + w1 * thicknessMm + w2 * mouldTempC + w3 * thicknessMm * mouldTempC;
  const naiveSec = Math.max(0.5, rawPred);

  const biFull = (CONVECTIVE_H_W_M2K * thicknessMm * 1e-3) / THERMAL_CONDUCTIVITY_W_MK;
  const z1 = solveRobinEigenvalues(0.5 * biFull, 1)[0] ?? 1;
  const amp1 = (4 * Math.sin(z1)) / (2 * z1 + Math.sin(2 * z1));
  const theta = Math.min(0.95, Math.max(0.02, (EJECT_TEMP_C - mouldTempC) / (MELT_TEMP_C - mouldTempC)));

  const [p0, p1, p2] = CALIBRATED.piWeights;
  const f1 = -Math.log(theta) / (4 * z1 * z1);
  const f2 = Math.log(amp1) / (4 * z1 * z1);
  const foHat = Math.max(0.01, p0 + p1 * f1 + p2 * f2);
  const piModelSec = (foHat * thicknessMm * thicknessMm) / THERMAL_DIFFUSIVITY_MM2_S;

  const inTrainingBox =
    thicknessMm >= TRAIN_BOX_MIN_MM - 1e-9 &&
    thicknessMm <= TRAIN_BOX_MAX_MM + 1e-9 &&
    mouldTempC >= 20 &&
    mouldTempC <= 80;

  const naiveRelErrorPct = (Math.abs(naiveSec - exactSec) / exactSec) * 100;
  const piRelErrorPct = (Math.abs(piModelSec - exactSec) / exactSec) * 100;

  const invariantValid = piModelSec > 0 && Number.isFinite(piModelSec) && piRelErrorPct < 5.0;
  const useSurrogate = inTrainingBox && invariantValid;

  return {
    thicknessMm,
    exactSec,
    naiveSec,
    piModelSec,
    certifiedSec: useSurrogate ? piModelSec : exactSec,
    naiveRelErrorPct,
    piRelErrorPct,
    inTrainingBox,
    gateMode: useSurrogate ? 'certified_surrogate' : 'exact_solver_fallback',
    biotNumber: biFull,
    fourierNumber: (THERMAL_DIFFUSIVITY_MM2_S * exactSec) / (thicknessMm * thicknessMm),
  };
}

export function buildThicknessCurve(mouldTempC: number, steps: number = 57): ScalingComparisonPoint[] {
  const points: ScalingComparisonPoint[] = [];
  for (let i = 0; i < steps; i++) {
    const s = TRAIN_BOX_MIN_MM + ((EVAL_MAX_MM - TRAIN_BOX_MIN_MM) * i) / (steps - 1);
    points.push(evaluateCoolingPoint(s, mouldTempC));
  }
  return points;
}
