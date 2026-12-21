// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import type { Locale } from '../data/evidence';
import { type ComputeEngineState, GpuWhisperRunner } from '../gpu/webgpuEngine';
import type { ObservatoryCopy } from '../i18n/translations';
import {
  AMBIENT_TEMP_K,
  ShiftedWhisperSimulation,
  WHISPER_DELTA_K,
  type WhisperTelemetry,
} from '../physics/shiftedThermal';

interface WhisperLabProps {
  readonly locale: Locale;
  readonly copy: ObservatoryCopy['exp2'];
  readonly engine: ComputeEngineState;
}

type AmplitudePreset = 0.00001 | 0.00002 | 0.001;

function colorDiverging(val: number, scale: number): readonly [number, number, number] {
  const norm = Math.max(-1, Math.min(1, val / scale));
  if (norm >= 0) {
    // Deep slate (12, 16, 24) -> Warm observatory amber-gold (251, 146, 60) -> bright cream
    const t = Math.sqrt(norm);
    return [
      Math.round(12 + 239 * t),
      Math.round(16 + 142 * t),
      Math.round(24 + 48 * t),
    ];
  }
  const t = Math.sqrt(-norm);
  return [
    Math.round(12 + 64 * t),
    Math.round(16 + 145 * t),
    Math.round(24 + 226 * t),
  ];
}

function createInitialWhisperSimulation(): ShiftedWhisperSimulation {
  const s = new ShiftedWhisperSimulation(96, 96);
  s.dropRipple(0.5, 0.5, WHISPER_DELTA_K);
  return s;
}

export function WhisperLab({ locale, copy, engine }: WhisperLabProps) {
  const simRef = useRef<ShiftedWhisperSimulation | null>(null);
  const getSim = useCallback((): ShiftedWhisperSimulation => {
    if (simRef.current === null) {
      simRef.current = createInitialWhisperSimulation();
    }
    return simRef.current;
  }, []);

  const gpuRunnerRef = useRef<GpuWhisperRunner | null>(null);
  const naiveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const shiftedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const naiveImgRef = useRef<ImageData | null>(null);
  const shiftedImgRef = useRef<ImageData | null>(null);
  const draggingRef = useRef<boolean>(false);
  const epochRef = useRef<number>(0);

  const [amplitude, setAmplitude] = useState<AmplitudePreset>(0.00001);
  const [telemetry, setTelemetry] = useState<WhisperTelemetry>(() =>
    createInitialWhisperSimulation().telemetry(),
  );

  useEffect(() => {
    const sim = getSim();
    gpuRunnerRef.current?.destroy();
    if (engine.backend === 'webgpu' && engine.device && engine.whisperPipeline) {
      gpuRunnerRef.current = new GpuWhisperRunner(engine.device, engine.whisperPipeline, sim.width, sim.height);
    } else {
      gpuRunnerRef.current = null;
    }
    return () => {
      gpuRunnerRef.current?.destroy();
      gpuRunnerRef.current = null;
    };
  }, [engine, getSim]);

  const drawPanels = useCallback((currentAmp: number) => {
    const sim = getSim();
    const cNaive = naiveCanvasRef.current;
    const cShift = shiftedCanvasRef.current;
    if (!cNaive || !cShift) return;

    const ctxN = cNaive.getContext('2d');
    const ctxS = cShift.getContext('2d');
    if (!ctxN || !ctxS) return;

    if (!naiveImgRef.current) naiveImgRef.current = ctxN.createImageData(sim.width, sim.height);
    if (!shiftedImgRef.current) shiftedImgRef.current = ctxS.createImageData(sim.width, sim.height);

    const imgN = naiveImgRef.current;
    const imgS = shiftedImgRef.current;
    const visualScale = Math.max(currentAmp * 0.45, 3e-6);
    const t0 = Math.fround(AMBIENT_TEMP_K);

    for (let i = 0; i < sim.shiftedU.length; i++) {
      const p = i * 4;
      const dNaive = (sim.naiveTemp[i] ?? t0) - AMBIENT_TEMP_K;
      const dShift = sim.shiftedU[i] ?? 0;

      const [rn, gn, bn] = colorDiverging(dNaive, visualScale);
      imgN.data[p] = rn;
      imgN.data[p + 1] = gn;
      imgN.data[p + 2] = bn;
      imgN.data[p + 3] = 255;

      const [rs, gs, bs] = colorDiverging(dShift, visualScale);
      imgS.data[p] = rs;
      imgS.data[p + 1] = gs;
      imgS.data[p + 2] = bs;
      imgS.data[p + 3] = 255;
    }

    ctxN.putImageData(imgN, 0, 0);
    ctxS.putImageData(imgS, 0, 0);
  }, [getSim]);

  useEffect(() => {
    let rafId = 0;
    let cancelled = false;
    let frameCounter = 0;

    const loop = () => {
      if (cancelled) return;
      const sim = getSim();

      const gpu = gpuRunnerRef.current;
      if (gpu) {
        if (!gpu.isBusy) {
          const stepEpoch = epochRef.current;
          void gpu
            .stepOnGpu(sim.naiveTemp, sim.naivePrev, sim.shiftedU, sim.shiftedPrev)
            .then((res) => {
              if (cancelled || !res || epochRef.current !== stepEpoch) return;
              sim.syncFromGpu(res.naiveNext, res.shiftNext);
              drawPanels(amplitude);
              frameCounter++;
              if (frameCounter % 3 === 0) {
                setTelemetry(sim.telemetry());
              }
            });
        }
      } else {
        sim.stepCpu(false);
        drawPanels(amplitude);
        frameCounter++;
        if (frameCounter % 3 === 0) {
          setTelemetry(sim.telemetry());
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [amplitude, drawPanels, getSim]);

  const injectAtPointer = (e: PointerEvent<HTMLCanvasElement>) => {
    const sim = getSim();
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    sim.dropRipple(nx, ny, amplitude);
    setTelemetry(sim.telemetry());
    drawPanels(amplitude);
  };

  const handleSelectAmplitude = (nextAmp: AmplitudePreset) => {
    const sim = getSim();
    epochRef.current += 1;
    setAmplitude(nextAmp);
    sim.reset();
    sim.dropRipple(0.5, 0.5, nextAmp);
    setTelemetry(sim.telemetry());
    drawPanels(nextAmp);
  };

  const stopDragging = () => {
    draggingRef.current = false;
  };

  const lostPct = (100 - telemetry.naiveSurvivingPct).toFixed(1);
  const formattedLostPct = locale === 'de' ? `${lostPct.replace('.', ',')} %` : `${lostPct}%`;
  const formattedHeat =
    locale === 'de'
      ? `${telemetry.landauerHeatZjAt300K.toFixed(1).replace('.', ',')} zJ`
      : `${telemetry.landauerHeatZjAt300K.toFixed(1)} zJ`;

  return (
    <section id="exp-whisper" className="experiment-section">
      <div className="experiment-header">
        <span className="step-badge">{copy.stepBadge}</span>
        <h2 className="experiment-title">{copy.title}</h2>
        <p className="experiment-subtitle">{copy.subtitle}</p>
        <div className="prose-block">
          <p>{copy.proseP1}</p>
          <p>{copy.proseP2}</p>
        </div>
        <div className="benchmark-callout">{copy.proseBenchmark}</div>
      </div>

      <div className="workbench-card">
        <div className="toolbar">
          <div className="toolbar-group">
            <button
              type="button"
              className={`btn ${amplitude === 0.00001 ? 'btn-active' : ''}`}
              onClick={() => handleSelectAmplitude(0.00001)}
            >
              {copy.ampWhisperLabel}
            </button>
            <button
              type="button"
              className={`btn ${amplitude === 0.00002 ? 'btn-active' : ''}`}
              onClick={() => handleSelectAmplitude(0.00002)}
            >
              {copy.ampThresholdLabel}
            </button>
            <button
              type="button"
              className={`btn ${amplitude === 0.001 ? 'btn-active' : ''}`}
              onClick={() => handleSelectAmplitude(0.001)}
            >
              {copy.ampClapLabel}
            </button>
          </div>

          <div className="toolbar-group">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                getSim().dropRipple(0.35 + Math.random() * 0.3, 0.35 + Math.random() * 0.3, amplitude);
              }}
            >
              {copy.dropCenterBtn}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const sim = getSim();
                epochRef.current += 1;
                sim.reset();
                setTelemetry(sim.telemetry());
                drawPanels(amplitude);
              }}
            >
              {copy.resetFieldBtn}
            </button>
          </div>
        </div>

        <p className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', margin: '0 0 0.6rem' }}>
          {copy.canvasHint}
        </p>

        <div className="dual-canvas-grid">
          <div className="canvas-frame">
            <div className="panel-caption">
              <strong>{copy.naivePanelTitle}</strong>
              <span>{copy.naivePanelSub}</span>
            </div>
            <canvas
              ref={naiveCanvasRef}
              width={96}
              height={96}
              className="sim-canvas smooth"
              style={{ cursor: 'crosshair', touchAction: 'none' }}
              onPointerDown={(e) => {
                draggingRef.current = true;
                injectAtPointer(e);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) injectAtPointer(e);
              }}
              onPointerUp={stopDragging}
              onPointerLeave={stopDragging}
              onPointerCancel={stopDragging}
              onLostPointerCapture={stopDragging}
              aria-label={copy.naivePanelTitle}
            />
          </div>

          <div className="canvas-frame">
            <div className="panel-caption">
              <strong>{copy.shiftedPanelTitle}</strong>
              <span>{copy.shiftedPanelSub}</span>
            </div>
            <canvas
              ref={shiftedCanvasRef}
              width={96}
              height={96}
              className="sim-canvas smooth"
              style={{ cursor: 'crosshair', touchAction: 'none' }}
              onPointerDown={(e) => {
                draggingRef.current = true;
                injectAtPointer(e);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) injectAtPointer(e);
              }}
              onPointerUp={stopDragging}
              onPointerLeave={stopDragging}
              onPointerCancel={stopDragging}
              onLostPointerCapture={stopDragging}
              aria-label={copy.shiftedPanelTitle}
            />
          </div>
        </div>

        <div className="telemetry-strip">
          <div className="stat-tile">
            <span className="stat-label">{copy.statAmbient}</span>
            <span className="stat-num">1/65,536 K</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statNaiveLoss}</span>
            <span className={`stat-num ${Number(lostPct) > 50 ? 'amber' : 'safe'}`}>
              {formattedLostPct}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statShiftedErr}</span>
            <span className="stat-num safe">
              {telemetry.shiftedRelError === 0 ? '0.0' : telemetry.shiftedRelError.toExponential(1)}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statBitsErased}</span>
            <span className="stat-num amber">
              {telemetry.bitsErasedEstimate.toLocaleString(locale === 'de' ? 'de-DE' : 'en-US')} bits
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statLandauerHeat}</span>
            <span className="stat-num">{formattedHeat}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
