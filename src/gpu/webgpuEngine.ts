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

export function getBackendBadgeLabel(backend: ComputeBackend): string {
  return backend === 'webgpu' ? 'WebGPU Compute Active' : 'CPU Exact Kernel Active';
}

export async function initComputeEngine(): Promise<ComputeEngineState> {
  if (cachedEnginePromise !== null) {
    return cachedEnginePromise;
  }

  cachedEnginePromise = (async (): Promise<ComputeEngineState> => {
    if (typeof navigator === 'undefined' || !('gpu' in navigator) || !navigator.gpu) {
      return {
        backend: 'cpu',
        adapterLabel: 'Deterministic TypeScript Kernel',
        device: null,
        hppPipeline: null,
        whisperPipeline: null,
        coronagraphPipeline: null,
      };
    }

    try {
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
      if (!adapter) {
        return {
          backend: 'cpu',
          adapterLabel: 'Deterministic TypeScript Kernel',
          device: null,
          hppPipeline: null,
          whisperPipeline: null,
          coronagraphPipeline: null,
        };
      }

      const device = await adapter.requestDevice();
      const hppModule = device.createShaderModule({ label: 'hppGas', code: hppGasShaderCode });
      const whisperModule = device.createShaderModule({ label: 'shiftedWave', code: shiftedWaveShaderCode });
      const coronaModule = device.createShaderModule({ label: 'coronagraph', code: coronagraphShaderCode });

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

      return {
        backend: 'webgpu',
        adapterLabel: 'WebGPU Hardware Compute',
        device,
        hppPipeline,
        whisperPipeline,
        coronagraphPipeline,
      };
    } catch {
      return {
        backend: 'cpu',
        adapterLabel: 'Deterministic TypeScript Kernel',
        device: null,
        hppPipeline: null,
        whisperPipeline: null,
        coronagraphPipeline: null,
      };
    }
  })();

  return cachedEnginePromise;
}

/**
 * Dedicated WebGPU Margolus HPP runner with preallocated GPU storage + staging buffers.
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

  public async stepOnGpu(cellsIn: Uint8Array, parity: 0 | 1): Promise<Uint8Array | null> {
    if (this.busy) return null;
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

  public async stepOnGpu(
    naiveCurr: Float32Array,
    naivePrev: Float32Array,
    shiftCurr: Float32Array,
    shiftPrev: Float32Array,
  ): Promise<{ readonly naiveNext: Float32Array; readonly shiftNext: Float32Array } | null> {
    if (this.busy) return null;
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
