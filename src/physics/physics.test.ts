// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';
import {
  compileAndValidateComputePipelines,
  GpuCoronagraphRunner,
  GpuHppRunner,
  GpuWhisperRunner,
} from '../gpu/webgpuEngine';
import { quantizePhaseRadians, simulateCoronagraph } from './coronagraph';
import { HPP_BLOCK_LUT, HPP_TARGET_PARTICLES, HppGasSimulation } from './hppGas';
import { computeThermalPiAudit, exactRationalNullspace, rat } from './rationalPi';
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

  it('guards non-radix-2 coronagraph sizes, non-finite phases, and out-of-range Tango counts', () => {
    expect(quantizePhaseRadians(Number.NaN, 8)).toBe(0);
    expect(() => simulateCoronagraph(8, true, 100)).toThrow(/power of two/i);

    const clampedCi = tangoScoreConfidenceInterval(80, 80, 100);
    expect(clampedCi[0]).toBeGreaterThanOrEqual(-1);
    expect(clampedCi[1]).toBeLessThanOrEqual(1);
    expect(evaluateTruthGate(Number.NaN, -5, Number.NaN, Number.NaN).verdict).toBe('hold');
  });
});

describe('Regression Audit: t=0 Multi-Cycle HppGas Reversal, Rational Rank, & WebGPU Validation', () => {
  it('maintains exact 0-bit error across multi-cycle t=0 roundtrips, negative steps, and tiny-grid perturbations', () => {
    const sim = new HppGasSimulation(256, 128, HPP_TARGET_PARTICLES);

    // Cycle 1: 0 -> 24 -> 0 -> restore forward (+t) at t=0 -> 19 -> 0
    for (let i = 0; i < 24; i++) sim.advanceCpuStep();
    sim.reverseTime();
    for (let i = 0; i < 24; i++) sim.advanceCpuStep();
    expect(sim.stepCount).toBe(0);
    expect(sim.telemetry().hammingFromInitial).toBe(0);

    // Restore forward readiness at t = 0 and run a second odd-length roundtrip
    sim.reverseTime();
    expect(sim.direction).toBe(1);
    expect(sim.parityForNextStep).toBe(0);
    for (let i = 0; i < 19; i++) sim.advanceCpuStep();
    sim.reverseTime();
    for (let i = 0; i < 19; i++) sim.advanceCpuStep();
    expect(sim.stepCount).toBe(0);
    expect(sim.telemetry().hammingFromInitial).toBe(0);
    expect(sim.telemetry().vacuumParticles).toBe(0);

    // Reverse directly from t = 0 into negative steps (0 -> -11 -> 0)
    sim.reverseTime();
    sim.reverseTime(); // back to dir = -1 from previous end-of-cycle state, or test fresh instance:
    const fresh = new HppGasSimulation(32, 16, 120);
    fresh.reverseTime();
    for (let i = 0; i < 11; i++) fresh.advanceCpuStep();
    expect(fresh.stepCount).toBe(-11);
    fresh.reverseTime();
    for (let i = 0; i < 11; i++) fresh.advanceCpuStep();
    expect(fresh.stepCount).toBe(0);
    expect(fresh.telemetry().hammingFromInitial).toBe(0);

    // Small 4x4 grid flipOneBit never produces negative modulo out-of-bounds indices
    const tiny = new HppGasSimulation(4, 4, 4);
    tiny.flipOneBit(false);
    expect(tiny.telemetry().totalParticles).toBe(4);
  });

  it('guards ShiftedWhisperSimulation against NaN/Inf ripples and exactRationalNullspace against ragged/fractional inputs', () => {
    const whisper = new ShiftedWhisperSimulation(32, 32);
    whisper.dropRipple(Number.NaN, 0.5, WHISPER_DELTA_K, 3.0);
    whisper.dropRipple(0.5, 0.5, WHISPER_DELTA_K, -1.0);
    expect(whisper.telemetry().shiftedNonZeroSites).toBe(0);

    expect(() => rat(1.5, 1)).toThrow(/safe integer/i);
    expect(() => exactRationalNullspace([[1, 2], [3]])).toThrow(/Inconsistent row length/i);

    // Rank-deficient 3x4 matrix with rank 2 -> nullspace dimension 2
    const rref = exactRationalNullspace([
      [1, 2, 0, -1],
      [2, 4, 0, -2],
      [0, 0, 1, 3],
    ]);
    expect(rref.rank).toBe(2);
    expect(rref.nullspaceBasis.length).toBe(2);
  });

  it('checks getCompilationInfo() errors, popErrorScope() validation errors, and destroys GPU buffers cleanly', async () => {
    (globalThis as unknown as { GPUBufferUsage: Record<string, number> }).GPUBufferUsage = {
      MAP_READ: 1,
      COPY_DST: 8,
      COPY_SRC: 4,
      UNIFORM: 64,
      STORAGE: 128,
    };

    const makeMockDevice = (opts: { compileError?: boolean; validationError?: boolean }) => {
      let destroyedBuffers = 0;
      let unmappedBuffers = 0;
      let scopesPushed = 0;
      let scopesPopped = 0;
      const device = {
        pushErrorScope: () => {
          scopesPushed++;
        },
        popErrorScope: () => {
          scopesPopped++;
          return Promise.resolve(
            opts.validationError ? ({ message: 'binding layout mismatch' } as GPUError) : null,
          );
        },
        createShaderModule: () =>
          ({
            getCompilationInfo: () =>
              Promise.resolve({
                messages: opts.compileError
                  ? [{ type: 'error', lineNum: 12, linePos: 4, message: 'invalid WGSL token' }]
                  : [],
              }),
          }) as unknown as GPUShaderModule,
        createComputePipelineAsync: () =>
          Promise.resolve({
            getBindGroupLayout: () => ({}) as GPUBindGroupLayout,
          } as unknown as GPUComputePipeline),
        createBuffer: () =>
          ({
            destroy: () => {
              destroyedBuffers++;
            },
            unmap: () => {
              unmappedBuffers++;
            },
          }) as unknown as GPUBuffer,
        createBindGroup: () => ({}) as GPUBindGroup,
        queue: {
          writeBuffer: () => {},
          submit: () => {},
        },
      } as unknown as GPUDevice;
      return {
        device,
        counts: () => ({ destroyedBuffers, unmappedBuffers, scopesPushed, scopesPopped }),
      };
    };

    const badShader = makeMockDevice({ compileError: true });
    await expect(compileAndValidateComputePipelines(badShader.device)).rejects.toThrow(
      /WGSL compilation error/i,
    );
    expect(badShader.counts().scopesPushed).toBe(1);
    expect(badShader.counts().scopesPopped).toBe(1);

    const badValidation = makeMockDevice({ validationError: true });
    await expect(compileAndValidateComputePipelines(badValidation.device)).rejects.toThrow(
      /WebGPU validation error/i,
    );

    const good = makeMockDevice({});
    const pipelines = await compileAndValidateComputePipelines(good.device);
    const hppRunner = new GpuHppRunner(good.device, pipelines.hppPipeline, 32, 16);
    const whisperRunner = new GpuWhisperRunner(good.device, pipelines.whisperPipeline, 32, 32);
    const coronaRunner = new GpuCoronagraphRunner(good.device, pipelines.coronagraphPipeline, 32);

    hppRunner.destroy();
    whisperRunner.destroy();
    coronaRunner.destroy();
    // 3 (HPP) + 9 (Whisper) + 5 (Coronagraph) = 17 GPU buffers destroyed deterministically
    expect(good.counts().destroyedBuffers).toBe(17);
  });
});
