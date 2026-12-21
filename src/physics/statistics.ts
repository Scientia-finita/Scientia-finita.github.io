// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

/**
 * Exact Unconditional Trinomial McNemar Power & Tango (1998) Score Confidence Intervals
 * ("Flipping a Coin in the Dark" / Scientia-finita/gate).
 */

export const SPIDER_TOTAL_N = 1034;
export const SPIDER_DIFFERING = 85;
export const SPIDER_NET_LOSS = 33;
export const SPIDER_LOST = (SPIDER_DIFFERING + SPIDER_NET_LOSS) / 2; // 59
export const SPIDER_GAINED = (SPIDER_DIFFERING - SPIDER_NET_LOSS) / 2; // 26
export const DEFAULT_MAX_ALLOWED_LOSS = 0.03;
const Z_95_TWO_SIDED = 1.959963984540054;

const MAX_PRECOMP_N = 1050;

const LOG_FACT: Float64Array = (() => {
  const arr = new Float64Array(MAX_PRECOMP_N + 1);
  for (let i = 2; i <= MAX_PRECOMP_N; i++) {
    arr[i] = (arr[i - 1] ?? 0) + Math.log(i);
  }
  return arr;
})();

function binomProb(n: number, k: number, p: number): number {
  if (k < 0 || k > n) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  const logComb = (LOG_FACT[n] ?? 0) - (LOG_FACT[k] ?? 0) - (LOG_FACT[n - k] ?? 0);
  return Math.exp(logComb + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

function exactFairTailUpper(d: number, lMin: number): number {
  let sum = 0;
  for (let k = lMin; k <= d; k++) {
    sum += binomProb(d, k, 0.5);
  }
  return sum;
}

/**
 * Precomputed conditional rejection probability R(d) = P(2-sided exact McNemar p <= 0.05 and L > G | D = d)
 * under the verified Spider paired regression parameters (L = 59, G = 26 out of d = 85 differing).
 */
const CONDITIONAL_REJECT_GIVEN_D: Float64Array = (() => {
  const arr = new Float64Array(MAX_PRECOMP_N + 1);
  const qLoss = SPIDER_LOST / SPIDER_DIFFERING; // 59 / 85

  for (let d = 1; d <= MAX_PRECOMP_N; d++) {
    // Find smallest l > d/2 such that 2 * P(Bin(d, 0.5) >= l) <= 0.05
    let lCrit = d + 1;
    for (let l = Math.floor(d / 2) + 1; l <= d; l++) {
      if (2 * exactFairTailUpper(d, l) <= 0.05) {
        lCrit = l;
        break;
      }
    }
    if (lCrit <= d) {
      let prob = 0;
      for (let l = lCrit; l <= d; l++) {
        prob += binomProb(d, l, qLoss);
      }
      arr[d] = prob;
    }
  }
  return arr;
})();

/**
 * Exact unconditional trinomial statistical power at sample size N in [1, 1050]
 * for the Spider paired parameters (p_differ = 85/1034, p_loss = 59/1034, p_gain = 26/1034).
 * Evaluates in O(N) arithmetic operations with zero Monte Carlo randomness.
 */
export function exactSpiderTrinomialPower(sampleSizeN: number): number {
  const n = Math.max(1, Math.min(MAX_PRECOMP_N, Math.round(sampleSizeN)));
  const pDiffer = SPIDER_DIFFERING / SPIDER_TOTAL_N;
  let power = 0;
  for (let d = 1; d <= n; d++) {
    const r = CONDITIONAL_REJECT_GIVEN_D[d] ?? 0;
    if (r > 0) {
      power += binomProb(n, d, pDiffer) * r;
    }
  }
  return power;
}

export function findMinimumSampleSizeForPower(targetPower: number = 0.8): number {
  for (let n = 10; n <= SPIDER_TOTAL_N; n++) {
    if (exactSpiderTrinomialPower(n) >= targetPower) {
      return n;
    }
  }
  return SPIDER_TOTAL_N;
}

/**
 * Tango (1998) asymptotic score statistic S(delta) for paired difference delta = p_lost - p_gained.
 * Solves constrained maximum-likelihood quadratic 2n*q^2 + (-l - g + (2n - l + g)*delta)*q - g*delta*(1 - delta) = 0
 * for q = p_gained in [max(0, -delta), min((1 - delta)/2, 1 - delta)].
 */
function tangoScoreStatistic(lost: number, gained: number, total: number, delta: number): number {
  const n = total;
  const clampedDelta = Math.max(-0.999999999, Math.min(0.999999999, delta));

  // Constrained MLE qHat for p_gained under p_lost - p_gained = delta
  const a = 2 * n;
  const b = -lost - gained + (2 * n - lost + gained) * clampedDelta;
  const c = -gained * clampedDelta * (1 - clampedDelta);
  const disc = Math.max(0, b * b - 4 * a * c);
  const qMin = Math.max(0, -clampedDelta);
  const qMax = Math.max(qMin, (1 - clampedDelta) / 2);
  let qHat = (-b + Math.sqrt(disc)) / (2 * a);
  qHat = Math.max(qMin, Math.min(qMax, qHat));

  const varianceTerm = Math.max(1e-15, n * (2 * qHat + clampedDelta - clampedDelta * clampedDelta));
  return (lost - gained - n * clampedDelta) / Math.sqrt(varianceTerm);
}

/**
 * Computes exact Tango (1998) 95% confidence interval [low, high] on net loss fraction (L - G) / N.
 * Verified against discovery_run.json (e.g. N=30, L=0, G=0 -> [-0.113513, +0.113513]).
 */
export function tangoScoreConfidenceInterval(
  gained: number,
  lost: number,
  total: number,
  zCrit: number = Z_95_TWO_SIDED,
): readonly [number, number] {
  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(gained) || !Number.isFinite(lost)) {
    return [-1, 1];
  }
  const nSafe = Math.max(1, Math.round(total));
  const gClamped = Math.max(0, Math.min(nSafe, Math.round(gained)));
  const lClamped = Math.max(0, Math.min(nSafe - gClamped, Math.round(lost)));
  gained = gClamped;
  lost = lClamped;
  total = nSafe;

  // Lower bound: solve S(delta) = +zCrit (since S(delta) is strictly decreasing in delta)
  let loA = -0.9999999;
  let hiA = 0.9999999;
  if (lost === 0 && gained === total) {
    loA = -1.0;
    hiA = -1.0;
  } else {
    for (let iter = 0; iter < 64; iter++) {
      const mid = 0.5 * (loA + hiA);
      if (tangoScoreStatistic(lost, gained, total, mid) > zCrit) {
        loA = mid;
      } else {
        hiA = mid;
      }
    }
  }
  const lower = lost === 0 && gained === total ? -1.0 : 0.5 * (loA + hiA);

  // Upper bound: solve S(delta) = -zCrit
  let loB = -0.9999999;
  let hiB = 0.9999999;
  if (lost === total && gained === 0) {
    loB = 1.0;
    hiB = 1.0;
  } else {
    for (let iter = 0; iter < 64; iter++) {
      const mid = 0.5 * (loB + hiB);
      if (tangoScoreStatistic(lost, gained, total, mid) > -zCrit) {
        loB = mid;
      } else {
        hiB = mid;
      }
    }
  }
  const upper = lost === total && gained === 0 ? 1.0 : 0.5 * (loB + hiB);

  return [lower, upper];
}

export type GateVerdict = 'ship' | 'hold' | 'cannot_tell';

export interface GateEvaluation {
  readonly sampleSizeN: number;
  readonly gained: number;
  readonly lost: number;
  readonly invariantFailures: number;
  readonly netLossFraction: number;
  readonly tangoCi: readonly [number, number];
  readonly detectionPower: number;
  readonly verdict: GateVerdict;
}

export function evaluateTruthGate(
  sampleSizeN: number,
  gained: number,
  lost: number,
  invariantFailures: number = 0,
  maxAllowedLoss: number = DEFAULT_MAX_ALLOWED_LOSS,
): GateEvaluation {
  const n = Number.isFinite(sampleSizeN) ? Math.max(1, Math.round(sampleSizeN)) : 1;
  const gSafe = Number.isFinite(gained) ? Math.max(0, Math.min(n, Math.round(gained))) : 0;
  const lSafe = Number.isFinite(lost) ? Math.max(0, Math.min(n - gSafe, Math.round(lost))) : 0;
  const invSafe = Number.isFinite(invariantFailures) ? Math.max(0, Math.round(invariantFailures)) : 1;
  const maxLossSafe = Number.isFinite(maxAllowedLoss) ? maxAllowedLoss : DEFAULT_MAX_ALLOWED_LOSS;
  const tangoCi = tangoScoreConfidenceInterval(gSafe, lSafe, n);
  const detectionPower = exactSpiderTrinomialPower(n);
  const netLossFraction = (lSafe - gSafe) / n;

  let verdict: GateVerdict;
  if (invSafe > 0 || tangoCi[0] > 0) {
    verdict = 'hold';
  } else if (tangoCi[1] <= maxLossSafe) {
    verdict = 'ship';
  } else {
    verdict = 'cannot_tell';
  }

  return {
    sampleSizeN: n,
    gained: gSafe,
    lost: lSafe,
    invariantFailures: invSafe,
    netLossFraction,
    tangoCi,
    detectionPower,
    verdict,
  };
}

export function expectedSpiderCountsAtN(sampleSizeN: number): { readonly gained: number; readonly lost: number } {
  const n = Math.max(1, Math.round(sampleSizeN));
  const lost = Math.round((n * SPIDER_LOST) / SPIDER_TOTAL_N);
  const gained = Math.round((n * SPIDER_GAINED) / SPIDER_TOTAL_N);
  return { gained, lost };
}
