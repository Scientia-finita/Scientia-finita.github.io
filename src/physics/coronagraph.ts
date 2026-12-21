// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

/**
 * Finite-Bit Coronagraph Pupil Phase Mask Quantizer & 2D Fraunhofer Diffraction ("Hiding a Star").
 * Quantizes continuous vortex + dark-hole phase masks into {64, 8, 4, 2}-bit discrete steps
 * and propagates complex wavefronts to the focal plane via exact radix-2 2D FFT.
 */

export type PhaseBitDepth = 64 | 8 | 4 | 2;

export interface CoronagraphResult {
  readonly bitDepth: PhaseBitDepth;
  readonly discreteLevels: string;
  readonly fftSize: number;
  readonly pupilPhase: Float32Array; // [-pi, pi] inside aperture, NaN outside
  readonly pupilMask: Uint8Array; // 1 inside circular pupil, 0 outside
  readonly log10Psf: Float32Array; // normalized log10(I / I_unocculted_peak)
  readonly meanDarkZoneLog10: number;
  readonly rmsPhaseErrorRad: number;
  readonly planetSnr: number;
  readonly planetCoord: readonly [number, number];
}

function fft1dInPlace(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  let j = 0;
  for (let i = 1; i < n; i++) {
    let bit = n >>> 1;
    while ((j & bit) !== 0) {
      j ^= bit;
      bit >>>= 1;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i] ?? 0;
      re[i] = re[j] ?? 0;
      re[j] = tr;
      const ti = im[i] ?? 0;
      im[i] = im[j] ?? 0;
      im[j] = ti;
    }
  }

  for (let len = 2; len <= n; len <<= 1) {
    const half = len >>> 1;
    const ang = (-2 * Math.PI) / len;
    const wLenRe = Math.cos(ang);
    const wLenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1.0;
      let wIm = 0.0;
      for (let k = 0; k < half; k++) {
        const uIdx = i + k;
        const vIdx = i + k + half;
        const uRe = re[uIdx] ?? 0;
        const uIm = im[uIdx] ?? 0;
        const vr0 = re[vIdx] ?? 0;
        const vi0 = im[vIdx] ?? 0;
        const vRe = vr0 * wRe - vi0 * wIm;
        const vIm = vr0 * wIm + vi0 * wRe;

        re[uIdx] = uRe + vRe;
        im[uIdx] = uIm + vIm;
        re[vIdx] = uRe - vRe;
        im[vIdx] = uIm - vIm;

        const nextWRe = wRe * wLenRe - wIm * wLenIm;
        wIm = wRe * wLenIm + wIm * wLenRe;
        wRe = nextWRe;
      }
    }
  }
}

function fft2dShiftIntensity(re2d: Float64Array, im2d: Float64Array, size: number): Float64Array {
  const rowRe = new Float64Array(size);
  const rowIm = new Float64Array(size);

  for (let y = 0; y < size; y++) {
    const off = y * size;
    for (let x = 0; x < size; x++) {
      rowRe[x] = re2d[off + x] ?? 0;
      rowIm[x] = im2d[off + x] ?? 0;
    }
    fft1dInPlace(rowRe, rowIm);
    for (let x = 0; x < size; x++) {
      re2d[off + x] = rowRe[x] ?? 0;
      im2d[off + x] = rowIm[x] ?? 0;
    }
  }

  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      rowRe[y] = re2d[y * size + x] ?? 0;
      rowIm[y] = im2d[y * size + x] ?? 0;
    }
    fft1dInPlace(rowRe, rowIm);
    for (let y = 0; y < size; y++) {
      re2d[y * size + x] = rowRe[y] ?? 0;
      im2d[y * size + x] = rowIm[y] ?? 0;
    }
  }

  const half = size >>> 1;
  const out = new Float64Array(size * size);
  for (let y = 0; y < size; y++) {
    const sy = (y + half) % size;
    for (let x = 0; x < size; x++) {
      const sx = (x + half) % size;
      const r = re2d[y * size + x] ?? 0;
      const im = im2d[y * size + x] ?? 0;
      out[sy * size + sx] = r * r + im * im;
    }
  }
  return out;
}

export function quantizePhaseRadians(phaseRad: number, bitDepth: PhaseBitDepth): number {
  if (!Number.isFinite(phaseRad)) {
    return 0;
  }
  const wrapped = phaseRad - 2 * Math.PI * Math.floor((phaseRad + Math.PI) / (2 * Math.PI));
  if (bitDepth === 64) {
    return wrapped;
  }
  const levels = 1 << bitDepth;
  const step = (2 * Math.PI) / levels;
  const qIndex = Math.round((wrapped + Math.PI) / step) % levels;
  return -Math.PI + qIndex * step;
}

export function simulateCoronagraph(
  bitDepth: PhaseBitDepth,
  injectPlanet: boolean = true,
  fftSize: number = 128,
): CoronagraphResult {
  if (!Number.isInteger(fftSize) || fftSize < 32 || (fftSize & (fftSize - 1)) !== 0) {
    throw new Error('fftSize must be an integer power of two >= 32 for radix-2 Fraunhofer FFT');
  }
  const pupilRadiusPx = fftSize * 0.22; // 4.54 pixels per lambda/D focal resolution
  const center = fftSize / 2;

  const pupilPhase = new Float32Array(fftSize * fftSize).fill(Number.NaN);
  const pupilMask = new Uint8Array(fftSize * fftSize);

  const starRe = new Float64Array(fftSize * fftSize);
  const starIm = new Float64Array(fftSize * fftSize);

  const planetRe = new Float64Array(fftSize * fftSize);
  const planetIm = new Float64Array(fftSize * fftSize);

  // Off-axis companion planet tilted into the right-hand discovery zone (+10, -3) focal pixels
  const tiltX = 10.0;
  const tiltY = -3.0;
  const planetFluxRatio = 4.5e-4; // faint off-axis companion inside apodized dark discovery zone
  const planetAmp = Math.sqrt(planetFluxRatio);

  let apertureSum = 0;
  let sqPhaseErr = 0;
  let activeCount = 0;

  for (let y = 0; y < fftSize; y++) {
    const dy = (y - center + 0.5) / pupilRadiusPx;
    for (let x = 0; x < fftSize; x++) {
      const dx = (x - center + 0.5) / pupilRadiusPx;
      const r2 = dx * dx + dy * dy;
      if (r2 <= 1.0) {
        const idx = y * fftSize + x;
        pupilMask[idx] = 1;
        const r = Math.sqrt(r2);

        // Squared Blackman radial apodizer suppresses Airy diffraction rings below 10^-5.5 in the dark zone;
        // telescope static wavefront error scatters speckles into [5..16] focal pixels unless cancelled by the B-bit phase mask!
        const w0 = 0.42 + 0.5 * Math.cos(Math.PI * r) + 0.08 * Math.cos(2 * Math.PI * r);
        const apod = w0 * w0;
        const staticAberration =
          1.35 * Math.sin(4.2 * Math.PI * dx + 1.4 * Math.PI * dy) +
          0.95 * Math.cos(5.6 * Math.PI * dx - 2.3 * Math.PI * dy) +
          0.75 * Math.sin(3.3 * Math.PI * (dx * dx - dy * dy) + 0.7);

        const idealMaskPhase = quantizePhaseRadians(-staticAberration, 64);
        const qMaskPhase = quantizePhaseRadians(-staticAberration, bitDepth);
        const residualPhase = staticAberration + qMaskPhase;

        let diff = qMaskPhase - idealMaskPhase;
        if (diff > Math.PI) diff -= 2 * Math.PI;
        if (diff < -Math.PI) diff += 2 * Math.PI;

        sqPhaseErr += diff * diff;
        activeCount++;
        apertureSum += apod;

        pupilPhase[idx] = qMaskPhase;
        starRe[idx] = apod * Math.cos(residualPhase);
        starIm[idx] = apod * Math.sin(residualPhase);

        if (injectPlanet) {
          const pTiltPhase =
            (2 * Math.PI * (tiltX * (x - center) + tiltY * (y - center))) / fftSize + residualPhase;
          planetRe[idx] = planetAmp * apod * Math.cos(pTiltPhase);
          planetIm[idx] = planetAmp * apod * Math.sin(pTiltPhase);
        }
      }
    }
  }

  const unoccultedPeak = Math.max(1e-12, apertureSum * apertureSum);
  const starPsf = fft2dShiftIntensity(starRe, starIm, fftSize);
  const planetPsf = injectPlanet ? fft2dShiftIntensity(planetRe, planetIm, fftSize) : new Float64Array(fftSize * fftSize);

  const log10Psf = new Float32Array(fftSize * fftSize);
  let darkSum = 0;
  let darkCount = 0;
  const planetPxX = Math.round(center + tiltX);
  const planetPxY = Math.round(center + tiltY);

  let backgroundStarAtPlanet = 0;
  let bgSamples = 0;

  for (let y = 0; y < fftSize; y++) {
    for (let x = 0; x < fftSize; x++) {
      const idx = y * fftSize + x;
      const totalI = ((starPsf[idx] ?? 0) + (planetPsf[idx] ?? 0)) / unoccultedPeak;
      const starOnlyI = (starPsf[idx] ?? 0) / unoccultedPeak;
      const clampedLog = Math.max(-7.5, Math.min(0, Math.log10(Math.max(1e-8, totalI))));
      log10Psf[idx] = clampedLog;

      const fx = x - center;
      const fy = y - center;
      const fr = Math.hypot(fx, fy);
      if (fx >= 5 && fx <= 16 && Math.abs(fy) <= 8 && fr >= 6) {
        darkSum += Math.log10(Math.max(1e-8, starOnlyI));
        darkCount++;
      }
      if (Math.hypot(x - planetPxX, y - planetPxY) <= 3.0 && Math.hypot(x - planetPxX, y - planetPxY) >= 1.2) {
        backgroundStarAtPlanet += starOnlyI;
        bgSamples++;
      }
    }
  }

  const pIdx = planetPxY * fftSize + planetPxX;
  const planetPeak = (planetPsf[pIdx] ?? 0) / unoccultedPeak;
  const speckleFloor = Math.max(1e-8, bgSamples > 0 ? backgroundStarAtPlanet / bgSamples : 1e-5);
  const planetSnr = injectPlanet ? planetPeak / speckleFloor : 0;

  return {
    bitDepth,
    discreteLevels: bitDepth === 64 ? 'Continuous binary64' : `${1 << bitDepth} phase steps`,
    fftSize,
    pupilPhase,
    pupilMask,
    log10Psf,
    meanDarkZoneLog10: darkCount > 0 ? darkSum / darkCount : -5,
    rmsPhaseErrorRad: activeCount > 0 ? Math.sqrt(sqPhaseErr / activeCount) : 0,
    planetSnr,
    planetCoord: [planetPxX, planetPxY],
  };
}
