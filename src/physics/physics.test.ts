import { describe, expect, it } from 'vitest';
import { simulateCoronagraph } from './coronagraph';
import { HPP_BLOCK_LUT, HPP_TARGET_PARTICLES, HppGasSimulation } from './hppGas';
import { computeThermalPiAudit } from './rationalPi';
import { evaluateCoolingPoint } from './scaling';
import { ShiftedWhisperSimulation, WHISPER_DELTA_K } from './shiftedThermal';
import {
  evaluateTruthGate,
  exactSpiderTrinomialPower,
  findMinimumSampleSizeForPower,
  tangoScoreConfidenceInterval,
} from './statistics';

function popcount4(x: number): number {
  let c = 0;
  for (let b = 0; b < 4; b++) {
    c += (x >>> b) & 1;
  }
  return c;
}

describe('Experiment 1: 2D Reversible HppGas (Perfume in a Room)', () => {
  it('enforces exact involution and particle conservation on all 16 Margolus 2x2 states', () => {
    expect(HPP_BLOCK_LUT.length).toBe(16);
    for (let m = 0; m < 16; m++) {
      const once = HPP_BLOCK_LUT[m] ?? -1;
      const twice = HPP_BLOCK_LUT[once] ?? -1;
      expect(twice).toBe(m);
      expect(popcount4(once)).toBe(popcount4(m));
    }
  });

  it('conserves all 8,258 particles and returns to t=0 with 0 stranded particles on exact reversal', () => {
    const sim = new HppGasSimulation(256, 128, HPP_TARGET_PARTICLES);
    const init = sim.telemetry();
    expect(init.totalParticles).toBe(8258);
    expect(init.leftParticles).toBe(8258);
    expect(init.vacuumParticles).toBe(0);
    expect(init.boltzmannBitsPerMacrocell).toBeCloseTo(29.9, 0);

    for (let step = 0; step < 48; step++) {
      sim.advanceCpuStep();
    }
    const mid = sim.telemetry();
    expect(mid.step).toBe(48);
    expect(mid.totalParticles).toBe(8258);
    expect(mid.vacuumParticles).toBeGreaterThan(1500);
    expect(mid.boltzmannBitsPerMacrocell).toBeGreaterThan(init.boltzmannBitsPerMacrocell + 8);

    sim.reverseTime();
    for (let step = 0; step < 48; step++) {
      sim.advanceCpuStep();
    }
    const back = sim.telemetry();
    expect(back.step).toBe(0);
    expect(back.totalParticles).toBe(8258);
    expect(back.vacuumParticles).toBe(0);
    expect(back.hammingFromInitial).toBe(0);
  });

  it('strands particles in the vacuum chamber when 1 butterfly perturbation is applied before reversal', () => {
    const sim = new HppGasSimulation(256, 128, HPP_TARGET_PARTICLES);
    for (let step = 0; step < 48; step++) {
      sim.advanceCpuStep();
    }
    sim.flipOneBit(false);
    sim.reverseTime();
    for (let step = 0; step < 48; step++) {
      sim.advanceCpuStep();
    }
    const back = sim.telemetry();
    expect(back.totalParticles).toBe(8258);
    expect(back.vacuumParticles).toBeGreaterThan(0);
    expect(back.hammingFromInitial).toBeGreaterThan(50);
  });
});

describe('Experiment 2: IEEE-754 Stagnation vs Constructive Shifted float32', () => {
  it('loses 100.0% of a 1e-5 K whisper in naive float32 at 288 K while shifted float32 keeps ~1e-6 accuracy', () => {
    expect(Math.fround(Math.fround(288.0) + Math.fround(WHISPER_DELTA_K))).toBe(Math.fround(288.0));

    const sim = new ShiftedWhisperSimulation(64, 64);
    sim.dropRipple(0.5, 0.5, WHISPER_DELTA_K);
    for (let i = 0; i < 40; i++) {
      sim.stepCpu(true);
    }
    const snap = sim.telemetry();
    expect(snap.naiveNonZeroSites).toBe(0);
    expect(snap.naiveRelError).toBe(1.0);
    expect(snap.naiveSurvivingPct).toBe(0);
    expect(snap.shiftedNonZeroSites).toBeGreaterThan(200);
    expect(snap.shiftedRelError).toBeLessThan(1e-5);
  });
});

describe('Experiment 3: Exact Rational (Q) Buckingham Pi & CertifiedPredictor Gate', () => {
  it('derives Fourier, Biot, and Theta groups with 0 rational rounding residual', () => {
    const audit = computeThermalPiAudit();
    expect(audit.basisMonomials.map((b) => b.symbol)).toEqual(['Fo', 'Bi', 'Theta']);
    for (const group of audit.basisMonomials) {
      expect(group.residualMaxAbs).toBe(0n);
    }
  });

  it('holds <1% thick-wall error for Pi-model, >15% for naive fit, and triggers Exact Solver Fallback past 3 mm', () => {
    const inside = evaluateCoolingPoint(2.0, 45);
    expect(inside.inTrainingBox).toBe(true);
    expect(inside.gateMode).toBe('certified_surrogate');
    expect(inside.piRelErrorPct).toBeLessThan(1.0);

    const thick = evaluateCoolingPoint(7.5, 45);
    expect(thick.inTrainingBox).toBe(false);
    expect(thick.gateMode).toBe('exact_solver_fallback');
    expect(thick.certifiedSec).toBe(thick.exactSec);
    expect(thick.naiveRelErrorPct).toBeGreaterThan(15.0);
    expect(thick.piRelErrorPct).toBeLessThan(1.0);
  });
});

describe('Experiment 4: Coronagraph Quantization & Exact Trinomial Statistical Power', () => {
  it('reproduces 26.9% power at N=200 and 80.0% power threshold at N=668 on 1,034 Spider pairs', () => {
    const p200 = exactSpiderTrinomialPower(200);
    expect(Number((p200 * 100).toFixed(1))).toBe(26.9);

    const minN80 = findMinimumSampleSizeForPower(0.8);
    expect(minN80).toBe(668);
    expect(exactSpiderTrinomialPower(667)).toBeLessThan(0.8);
    expect(exactSpiderTrinomialPower(668)).toBeGreaterThanOrEqual(0.8);
    expect(Number((exactSpiderTrinomialPower(668) * 100).toFixed(1))).toBe(80.0);
  });

  it('matches verified Tango 95% score confidence intervals and 3-way Truth Gate verdicts', () => {
    const ci30 = tangoScoreConfidenceInterval(0, 0, 30);
    expect(ci30[0]).toBeCloseTo(-0.113513, 5);
    expect(ci30[1]).toBeCloseTo(0.113513, 5);

    const ci736 = tangoScoreConfidenceInterval(2, 645, 736);
    expect(ci736[0]).toBeCloseTo(0.846782, 4);
    expect(ci736[1]).toBeCloseTo(0.896126, 4);

    expect(evaluateTruthGate(30, 0, 0, 0).verdict).toBe('cannot_tell');
    expect(evaluateTruthGate(668, 17, 38, 0).verdict).toBe('hold');
    expect(evaluateTruthGate(668, 6, 4, 0).verdict).toBe('ship');
  });

  it('degrades dark-zone coronagraph contrast and planet SNR when quantized from 64-bit down to 2-bit', () => {
    const c64 = simulateCoronagraph(64, true, 128);
    const c8 = simulateCoronagraph(8, true, 128);
    const c2 = simulateCoronagraph(2, true, 128);

    expect(c64.rmsPhaseErrorRad).toBe(0);
    expect(c8.rmsPhaseErrorRad).toBeLessThan(0.02);
    expect(c2.rmsPhaseErrorRad).toBeGreaterThan(0.35);
    expect(c64.meanDarkZoneLog10).toBeLessThan(c2.meanDarkZoneLog10);
    expect(c64.planetSnr).toBeGreaterThan(c2.planetSnr);
  });
});
