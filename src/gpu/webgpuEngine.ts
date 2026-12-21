// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import coronagraphShaderCode from './coronagraph.wgsl?raw';
import hppGasShaderCode from './hppGas.wgsl?raw';
import shiftedWaveShaderCode from './shiftedWave.wgsl?raw';

export type ComputeBackend = 'webgpu' | 'cpu';

export interface ComputeEngineState {
  readonly backend: ComputeBackend;
  readonly adapterLabel: string;
  readonly device: GPUDevice | null;
  readonly hppPipeline: GPUComputePipeline | null;
  readonly whisperPipeline: GPUComputePipeline | null;
  readonly coronagraphPipeline: GPUComputePipeline | null;
}

let cachedEnginePromise: Promise<ComputeEngineState> | null = null;

const CPU_FALLBACK_STATE: ComputeEngineState = {
  backend: 'cpu',
  adapterLabel: 'Deterministic TypeScript Kernel',
  device: null,
  hppPipeline: null,
  whisperPipeline: null,
  coronagraphPipeline: null,
};

export function getBackendBadgeLabel(backend: ComputeBackend): string {
  return backend === 'webgpu' ? 'WebGPU Compute Active' : 'CPU Exact Kernel Active';
}

async function assertShaderCompiledCleanly(module: GPUShaderModule, label: string): Promise<void> {
  if (typeof module.getCompilationInfo !== 'function') {
    return;
  }
  const info = await module.getCompilationInfo();
  const errors = info.messages.filter((msg) => msg.type === 'error');
  if (errors.length > 0) {
    const summary = errors.map((e) => `${label}:${e.lineNum}:${e.linePos} ${e.message}`).join('; ');
    throw new Error(`WGSL compilation error in ${summary}`);
  }
}

export async function compileAndValidateComputePipelines(device: GPUDevice): Promise<{
  readonly hppPipeline: GPUComputePipeline;
  readonly whisperPipeline: GPUComputePipeline;
  readonly coronagraphPipeline: GPUComputePipeline;
}> {
  const hasErrorScopes =
    typeof device.pushErrorScope === 'function' && typeof device.popErrorScope === 'function';

  if (hasErrorScopes) {
    device.pushErrorScope('validation');
  }

  let scopePopped = false;
  try {
    const hppModule = device.createShaderModule({ label: 'hppGas', code: hppGasShaderCode });
    const whisperModule = device.createShaderModule({ label: 'shiftedWave', code: shiftedWaveShaderCode });
    const coronaModule = device.createShaderModule({ label: 'coronagraph', code: coronagraphShaderCode });

    await Promise.all([
      assertShaderCompiledCleanly(hppModule, 'hppGas'),
      assertShaderCompiledCleanly(whisperModule, 'shiftedWave'),
      assertShaderCompiledCleanly(coronaModule, 'coronagraph'),
    ]);

    const [hppPipeline, whisperPipeline, coronagraphPipeline] = await Promise.all([
      device.createComputePipelineAsync({
        label: 'hppPipeline',
        layout: 'auto',
        compute: { module: hppModule, entryPoint: 'main' },
      }),
      device.createComputePipelineAsync({
        label: 'whisperPipeline',
        layout: 'auto',
        compute: { module: whisperModule, entryPoint: 'main' },
      }),
      device.createComputePipelineAsync({
        label: 'coronagraphPipeline',
        layout: 'auto',
        compute: { module: coronaModule, entryPoint: 'main' },
      }),
    ]);

    if (hasErrorScopes) {
      scopePopped = true;
      const validationErr = await device.popErrorScope();
      if (validationErr !== null) {
        throw new Error(`WebGPU validation error: ${validationErr.message}`);
      }
    }

    return { hppPipeline, whisperPipeline, coronagraphPipeline };
  } catch (err) {
    if (hasErrorScopes && !scopePopped) {
      try {
        await device.popErrorScope();
      } catch {
        // Ignore secondary popErrorScope failures during device teardown
      }
    }
    throw err;
  }
}

export async function initComputeEngine(): Promise<ComputeEngineState> {
  if (cachedEnginePromise !== null) {
    return cachedEnginePromise;
  }

  cachedEnginePromise = (async (): Promise<ComputeEngineState> => {
    if (typeof navigator === 'undefined' || !('gpu' in navigator) || !navigator.gpu) {
      return CPU_FALLBACK_STATE;
    }

    let device: GPUDevice | null = null;
    try {
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
      if (!adapter) {
        return CPU_FALLBACK_STATE;
      }

      device = await adapter.requestDevice();
      const { hppPipeline, whisperPipeline, coronagraphPipeline } =
        await compileAndValidateComputePipelines(device);

      if ('lost' in device && device.lost) {
        void device.lost.then(() => {
          cachedEnginePromise = null;
        });
      }

      return {
        backend: 'webgpu',
        adapterLabel: 'WebGPU Hardware Compute',
        device,
        hppPipeline,
        whisperPipeline,
        coronagraphPipeline,
      };
    } catch {
      if (device && typeof device.destroy === 'function') {
        try {
          device.destroy();
        } catch {
          // Ignore teardown errors on failed WebGPU device initialization
        }
      }
      return CPU_FALLBACK_STATE;
    }
  })();

  return cachedEnginePromise;
}

/**
 * Dedicated WebGPU Margolus HPP runner with preallocated GPU storage + staging buffers and deterministic cleanup.
 */
export class GpuHppRunner {
  private readonly device: GPUDevice;
  private readonly pipeline: GPUComputePipeline;
  private readonly width: number;
  private readonly height: number;
  private readonly paramBuf: GPUBuffer;
  private readonly cellBuf: GPUBuffer;
  private readonly readBuf: GPUBuffer;
  private readonly bindGroup: GPUBindGroup;
  private readonly uploadScratch: Uint32Array<ArrayBuffer>;
  private busy = false;
  private destroyed = false;

  public constructor(device: GPUDevice, pipeline: GPUComputePipeline, width: number, height: number) {
    this.device = device;
    this.pipeline = pipeline;
    this.width = width;
    this.height = height;
    const byteLength = width * height * 4;
    this.uploadScratch = new Uint32Array(new ArrayBuffer(byteLength));

    this.paramBuf = device.createBuffer({
      size: 16,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.cellBuf = device.createBuffer({
      size: byteLength,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC,
    });
    this.readBuf = device.createBuffer({
      size: byteLength,
      usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
    });

    this.bindGroup = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.paramBuf } },
        { binding: 1, resource: { buffer: this.cellBuf } },
      ],
    });
  }

  public get isBusy(): boolean {
    return this.busy;
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    try {
      this.readBuf.unmap();
    } catch {
      // Buffer may not be currently mapped
    }
    this.paramBuf.destroy();
    this.cellBuf.destroy();
    this.readBuf.destroy();
  }

  public async stepOnGpu(cellsIn: Uint8Array, parity: 0 | 1): Promise<Uint8Array | null> {
    if (this.busy || this.destroyed) return null;
    this.busy = true;
    try {
      for (let i = 0; i < cellsIn.length; i++) {
        this.uploadScratch[i] = cellsIn[i] ?? 0;
      }
      const params = new Uint32Array(new ArrayBuffer(16));
      params[0] = this.width;
      params[1] = this.height;
      params[2] = parity;
      params[3] = 0;

      this.device.queue.writeBuffer(this.paramBuf, 0, params);
      this.device.queue.writeBuffer(this.cellBuf, 0, this.uploadScratch);

      const encoder = this.device.createCommandEncoder();
      const pass = encoder.beginComputePass();
      pass.setPipeline(this.pipeline);
      pass.setBindGroup(0, this.bindGroup);
      const wgX = Math.ceil(this.width / 2 / 8);
      const wgY = Math.ceil(this.height / 2 / 8);
      pass.dispatchWorkgroups(wgX, wgY, 1);
      pass.end();

      const byteLength = this.width * this.height * 4;
      encoder.copyBufferToBuffer(this.cellBuf, 0, this.readBuf, 0, byteLength);
      this.device.queue.submit([encoder.finish()]);

      await this.readBuf.mapAsync(GPUMapMode.READ);
      if (this.destroyed) {
        return null;
      }
      const mapped = new Uint32Array(this.readBuf.getMappedRange());
      const out = new Uint8Array(mapped.length);
      for (let i = 0; i < mapped.length; i++) {
        out[i] = (mapped[i] ?? 0) & 1;
      }
      this.readBuf.unmap();
      return out;
    } catch {
      return null;
    } finally {
      this.busy = false;
    }
  }
}

/**
 * Dedicated WebGPU Shifted Wave runner advancing both Naive f32 and Shifted f32 buffers on GPU hardware.
 */
export class GpuWhisperRunner {
  private readonly device: GPUDevice;
  private readonly pipeline: GPUComputePipeline;
  private readonly width: number;
  private readonly height: number;
  private readonly paramBuf: GPUBuffer;
  private readonly naiveCurrBuf: GPUBuffer;
  private readonly naivePrevBuf: GPUBuffer;
  private readonly naiveNextBuf: GPUBuffer;
  private readonly shiftCurrBuf: GPUBuffer;
  private readonly shiftPrevBuf: GPUBuffer;
  private readonly shiftNextBuf: GPUBuffer;
  private readonly readNaiveBuf: GPUBuffer;
  private readonly readShiftBuf: GPUBuffer;
  private readonly bindGroup: GPUBindGroup;
  private busy = false;
  private destroyed = false;

  public constructor(device: GPUDevice, pipeline: GPUComputePipeline, width: number, height: number) {
    this.device = device;
    this.pipeline = pipeline;
    this.width = width;
    this.height = height;
    const byteLen = width * height * 4;

    this.paramBuf = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    this.naiveCurrBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    this.naivePrevBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    this.naiveNextBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
    this.shiftCurrBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    this.shiftPrevBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    this.shiftNextBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
    this.readNaiveBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
    this.readShiftBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });

    const paramArr = new ArrayBuffer(16);
    const u32View = new Uint32Array(paramArr);
    const f32View = new Float32Array(paramArr);
    u32View[0] = width;
    u32View[1] = height;
    f32View[2] = Math.fround(0.22);
    f32View[3] = Math.fround(0.994);
    device.queue.writeBuffer(this.paramBuf, 0, paramArr);

    this.bindGroup = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.paramBuf } },
        { binding: 1, resource: { buffer: this.naiveCurrBuf } },
        { binding: 2, resource: { buffer: this.naivePrevBuf } },
        { binding: 3, resource: { buffer: this.naiveNextBuf } },
        { binding: 4, resource: { buffer: this.shiftCurrBuf } },
        { binding: 5, resource: { buffer: this.shiftPrevBuf } },
        { binding: 6, resource: { buffer: this.shiftNextBuf } },
      ],
    });
  }

  public get isBusy(): boolean {
    return this.busy;
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const mappedBuf of [this.readNaiveBuf, this.readShiftBuf]) {
      try {
        mappedBuf.unmap();
      } catch {
        // Buffer may not be currently mapped
      }
    }
    this.paramBuf.destroy();
    this.naiveCurrBuf.destroy();
    this.naivePrevBuf.destroy();
    this.naiveNextBuf.destroy();
    this.shiftCurrBuf.destroy();
    this.shiftPrevBuf.destroy();
    this.shiftNextBuf.destroy();
    this.readNaiveBuf.destroy();
    this.readShiftBuf.destroy();
  }

  public async stepOnGpu(
    naiveCurr: Float32Array,
    naivePrev: Float32Array,
    shiftCurr: Float32Array,
    shiftPrev: Float32Array,
  ): Promise<{ readonly naiveNext: Float32Array; readonly shiftNext: Float32Array } | null> {
    if (this.busy || this.destroyed) return null;
    this.busy = true;
    try {
      const byteLen = this.width * this.height * 4;
      this.device.queue.writeBuffer(
        this.naiveCurrBuf,
        0,
        naiveCurr.buffer as ArrayBuffer,
        naiveCurr.byteOffset,
        naiveCurr.byteLength,
      );
      this.device.queue.writeBuffer(
        this.naivePrevBuf,
        0,
        naivePrev.buffer as ArrayBuffer,
        naivePrev.byteOffset,
        naivePrev.byteLength,
      );
      this.device.queue.writeBuffer(
        this.shiftCurrBuf,
        0,
        shiftCurr.buffer as ArrayBuffer,
        shiftCurr.byteOffset,
        shiftCurr.byteLength,
      );
      this.device.queue.writeBuffer(
        this.shiftPrevBuf,
        0,
        shiftPrev.buffer as ArrayBuffer,
        shiftPrev.byteOffset,
        shiftPrev.byteLength,
      );

      const encoder = this.device.createCommandEncoder();
      const pass = encoder.beginComputePass();
      pass.setPipeline(this.pipeline);
      pass.setBindGroup(0, this.bindGroup);
      pass.dispatchWorkgroups(Math.ceil(this.width / 8), Math.ceil(this.height / 8), 1);
      pass.end();

      encoder.copyBufferToBuffer(this.naiveNextBuf, 0, this.readNaiveBuf, 0, byteLen);
      encoder.copyBufferToBuffer(this.shiftNextBuf, 0, this.readShiftBuf, 0, byteLen);
      this.device.queue.submit([encoder.finish()]);

      await Promise.all([this.readNaiveBuf.mapAsync(GPUMapMode.READ), this.readShiftBuf.mapAsync(GPUMapMode.READ)]);
      if (this.destroyed) {
        return null;
      }
      const naiveNext = new Float32Array(this.readNaiveBuf.getMappedRange()).slice();
      const shiftNext = new Float32Array(this.readShiftBuf.getMappedRange()).slice();
      this.readNaiveBuf.unmap();
      this.readShiftBuf.unmap();
      return { naiveNext, shiftNext };
    } catch {
      return null;
    } finally {
      this.busy = false;
    }
  }
}

/**
 * Dedicated WebGPU Fraunhofer Coronagraph runner with deterministic buffer lifecycle cleanup.
 */
export class GpuCoronagraphRunner {
  private readonly device: GPUDevice;
  private readonly pipeline: GPUComputePipeline;
  private readonly size: number;
  private readonly paramBuf: GPUBuffer;
  private readonly pupilReBuf: GPUBuffer;
  private readonly pupilImBuf: GPUBuffer;
  private readonly focalOutBuf: GPUBuffer;
  private readonly readBuf: GPUBuffer;
  private readonly bindGroup: GPUBindGroup;
  private busy = false;
  private destroyed = false;

  public constructor(device: GPUDevice, pipeline: GPUComputePipeline, size: number) {
    this.device = device;
    this.pipeline = pipeline;
    this.size = size;
    const byteLen = size * size * 4;

    this.paramBuf = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    this.pupilReBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    this.pupilImBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    this.focalOutBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
    this.readBuf = device.createBuffer({ size: byteLen, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });

    this.bindGroup = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.paramBuf } },
        { binding: 1, resource: { buffer: this.pupilReBuf } },
        { binding: 2, resource: { buffer: this.pupilImBuf } },
        { binding: 3, resource: { buffer: this.focalOutBuf } },
      ],
    });
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    try {
      this.readBuf.unmap();
    } catch {
      // Buffer may not be currently mapped
    }
    this.paramBuf.destroy();
    this.pupilReBuf.destroy();
    this.pupilImBuf.destroy();
    this.focalOutBuf.destroy();
    this.readBuf.destroy();
  }

  public async evaluateFocalIntensity(
    pupilRe: Float32Array,
    pupilIm: Float32Array,
    unoccultedPeak: number,
  ): Promise<Float32Array | null> {
    if (this.busy || this.destroyed) return null;
    this.busy = true;
    try {
      const byteLen = this.size * this.size * 4;
      const paramArr = new ArrayBuffer(16);
      const u32 = new Uint32Array(paramArr);
      const f32 = new Float32Array(paramArr);
      u32[0] = this.size;
      f32[1] = Math.fround(Math.max(unoccultedPeak, 1e-12));
      u32[2] = 0;
      u32[3] = 0;

      this.device.queue.writeBuffer(this.paramBuf, 0, paramArr);
      this.device.queue.writeBuffer(
        this.pupilReBuf,
        0,
        pupilRe.buffer as ArrayBuffer,
        pupilRe.byteOffset,
        pupilRe.byteLength,
      );
      this.device.queue.writeBuffer(
        this.pupilImBuf,
        0,
        pupilIm.buffer as ArrayBuffer,
        pupilIm.byteOffset,
        pupilIm.byteLength,
      );

      const encoder = this.device.createCommandEncoder();
      const pass = encoder.beginComputePass();
      pass.setPipeline(this.pipeline);
      pass.setBindGroup(0, this.bindGroup);
      const wg = Math.ceil(this.size / 8);
      pass.dispatchWorkgroups(wg, wg, 1);
      pass.end();

      encoder.copyBufferToBuffer(this.focalOutBuf, 0, this.readBuf, 0, byteLen);
      this.device.queue.submit([encoder.finish()]);

      await this.readBuf.mapAsync(GPUMapMode.READ);
      if (this.destroyed) return null;
      const out = new Float32Array(this.readBuf.getMappedRange()).slice();
      this.readBuf.unmap();
      return out;
    } catch {
      return null;
    } finally {
      this.busy = false;
    }
  }
}
