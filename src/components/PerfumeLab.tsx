// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Locale } from '../data/evidence';
import { type ComputeEngineState, GpuHppRunner } from '../gpu/webgpuEngine';
import type { ObservatoryCopy } from '../i18n/translations';
import { HppGasSimulation, type HppTelemetry } from '../physics/hppGas';

interface PerfumeLabProps {
  readonly locale: Locale;
  readonly copy: ObservatoryCopy['exp1'];
  readonly engine: ComputeEngineState;
}

interface EntropySample {
  readonly step: number;
  readonly bits: number;
}

function formatInt(n: number, locale: Locale): string {
  return n.toLocaleString(locale === 'de' ? 'de-DE' : 'en-US');
}

function formatDec(n: number, digits: number, locale: Locale): string {
  const s = n.toFixed(digits);
  return locale === 'de' ? s.replace('.', ',') : s;
}

export function PerfumeLab({ locale, copy, engine }: PerfumeLabProps) {
  const simRef = useRef<HppGasSimulation | null>(null);
  const getSim = useCallback((): HppGasSimulation => {
    if (simRef.current === null) {
      simRef.current = new HppGasSimulation();
    }
    return simRef.current;
  }, []);

  const gpuRunnerRef = useRef<GpuHppRunner | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageDataRef = useRef<ImageData | null>(null);
  const epochRef = useRef<number>(0);

  const [running, setRunning] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<HppTelemetry>(() => new HppGasSimulation().telemetry());
  const [history, setHistory] = useState<readonly EntropySample[]>(() => {
    const t0 = new HppGasSimulation().telemetry();
    return [{ step: 0, bits: t0.boltzmannBitsPerMacrocell }];
  });

  useEffect(() => {
    const sim = getSim();
    gpuRunnerRef.current?.destroy();
    if (engine.backend === 'webgpu' && engine.device && engine.hppPipeline) {
      gpuRunnerRef.current = new GpuHppRunner(engine.device, engine.hppPipeline, sim.width, sim.height);
    } else {
      gpuRunnerRef.current = null;
    }
    return () => {
      gpuRunnerRef.current?.destroy();
      gpuRunnerRef.current = null;
    };
  }, [engine, getSim]);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const sim = getSim();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!imageDataRef.current || imageDataRef.current.width !== sim.width) {
      imageDataRef.current = ctx.createImageData(sim.width, sim.height);
    }
    const img = imageDataRef.current;
    const data = img.data;
    const halfW = sim.width >>> 1;

    for (let y = 0; y < sim.height; y++) {
      const row = y * sim.width;
      for (let x = 0; x < sim.width; x++) {
        const idx = row + x;
        const p = idx * 4;
        const occupied = (sim.grid[idx] ?? 0) !== 0;

        if (x === halfW) {
          // Subtle permeable partition line separating bottle chamber from vacuum chamber
          data[p] = occupied ? 251 : 48;
          data[p + 1] = occupied ? 146 : 62;
          data[p + 2] = occupied ? 60 : 84;
          data[p + 3] = 255;
        } else if (occupied) {
          if (x < halfW) {
            // Left chamber particle: luminous observatory cobalt-cyan
            data[p] = 96;
            data[p + 1] = 165;
            data[p + 2] = 250;
            data[p + 3] = 255;
          } else {
            // Right vacuum chamber diffused particle: warm perfume amber
            data[p] = 251;
            data[p + 1] = 146;
            data[p + 2] = 60;
            data[p + 3] = 255;
          }
        } else {
          // Deep observatory chamber background
          data[p] = x < halfW ? 13 : 10;
          data[p + 1] = x < halfW ? 18 : 13;
          data[p + 2] = x < halfW ? 27 : 20;
          data[p + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [getSim]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  useEffect(() => {
    if (!running) return;
    let rafId = 0;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      const sim = getSim();

      // Auto-pause cleanly when reversed back to t = 0 and restore forward (+t) readiness with 0-bit drift
      if (sim.direction === -1 && sim.stepCount <= 0) {
        sim.reverseTime();
        setRunning(false);
        const snap = sim.telemetry();
        setTelemetry(snap);
        drawCanvas();
        return;
      }

      const gpuRunner = gpuRunnerRef.current;
      if (gpuRunner) {
        if (!gpuRunner.isBusy) {
          const stepEpoch = epochRef.current;
          void gpuRunner.stepOnGpu(sim.grid, sim.parityForNextStep).then((out) => {
            if (cancelled || !out || epochRef.current !== stepEpoch) return;
            sim.recordExternalGpuStep(out);
            if (sim.direction === -1 && sim.stepCount <= 0) {
              sim.reverseTime();
              setRunning(false);
            }
            const snap = sim.telemetry();
            setTelemetry(snap);
            setHistory((prev) => [...prev.slice(-180), { step: snap.step, bits: snap.boltzmannBitsPerMacrocell }]);
            drawCanvas();
          });
        }
      } else {
        sim.advanceCpuStep();
        if (sim.direction === -1 && sim.stepCount <= 0) {
          sim.reverseTime();
          setRunning(false);
        }
        const snap = sim.telemetry();
        setTelemetry(snap);
        setHistory((prev) => [...prev.slice(-180), { step: snap.step, bits: snap.boltzmannBitsPerMacrocell }]);
        drawCanvas();
        if (!sim.stepCount && sim.direction === 1) {
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [running, drawCanvas, getSim]);

  const handleToggleRunning = () => {
    const sim = getSim();
    epochRef.current += 1;
    if (!running && sim.direction === -1 && sim.stepCount <= 0) {
      sim.reverseTime();
      setTelemetry(sim.telemetry());
    }
    setRunning((r) => !r);
  };

  const handleReverse = () => {
    const sim = getSim();
    if (sim.stepCount <= 0 && sim.direction === 1) {
      return;
    }
    epochRef.current += 1;
    sim.reverseTime();
    setTelemetry(sim.telemetry());
  };

  const handleButterfly = () => {
    const sim = getSim();
    if (sim.butterflyApplied) return;
    epochRef.current += 1;
    sim.flipOneBit(false);
    const snap = sim.telemetry();
    setTelemetry(snap);
    drawCanvas();
  };

  const handleReset = () => {
    const sim = getSim();
    epochRef.current += 1;
    setRunning(false);
    sim.reset();
    const snap = sim.telemetry();
    setTelemetry(snap);
    setHistory([{ step: 0, bits: snap.boltzmannBitsPerMacrocell }]);
    drawCanvas();
  };

  // Build SVG polyline for Boltzmann entropy trajectory
  const svgW = 640;
  const svgH = 112;
  const minBits = 28;
  const maxBits = 50;
  const pointsAttr = history
    .map((pt, idx) => {
      const x = history.length <= 1 ? 16 : 16 + ((svgW - 32) * idx) / (history.length - 1);
      const normY = Math.max(0, Math.min(1, (pt.bits - minBits) / (maxBits - minBits)));
      const y = svgH - 16 - normY * (svgH - 28);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <section id="exp-perfume" className="experiment-section">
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
              className="btn btn-primary"
              onClick={handleToggleRunning}
            >
              {running ? copy.pauseBtn : copy.releaseBtn}
            </button>
            <button
              type="button"
              className="btn"
              onClick={handleReverse}
              disabled={!running && telemetry.step === 0 && telemetry.direction === 1}
            >
              {copy.reverseBtn} ({telemetry.direction === 1 ? copy.directionForward : copy.directionBackward})
            </button>
            <button
              type="button"
              className={`btn ${telemetry.butterflyApplied ? 'btn-amber' : ''}`}
              onClick={handleButterfly}
              disabled={telemetry.butterflyApplied}
            >
              {telemetry.butterflyApplied ? copy.butterflyDoneBtn : copy.butterflyBtn}
            </button>
            <button type="button" className="btn" onClick={handleReset}>
              {copy.resetBtn}
            </button>
          </div>
        </div>

        <div className="canvas-frame">
          <div className="chamber-labels">
            <span>
              {copy.leftChamberLabel}: {formatInt(telemetry.leftParticles, locale)}
            </span>
            <span>
              {copy.vacuumChamberLabel}: {formatInt(telemetry.vacuumParticles, locale)}
            </span>
          </div>
          <canvas
            ref={canvasRef}
            width={256}
            height={128}
            className="sim-canvas"
            aria-label={copy.title}
          />
        </div>

        <div className="telemetry-strip">
          <div className="stat-tile">
            <span className="stat-label">{copy.statStep}</span>
            <span className="stat-num">{formatInt(telemetry.step, locale)}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statConserved}</span>
            <span className="stat-num safe">{formatInt(telemetry.totalParticles, locale)}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statVacuum}</span>
            <span className={`stat-num ${telemetry.vacuumParticles > 0 ? 'amber' : 'safe'}`}>
              {formatInt(telemetry.vacuumParticles, locale)}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statEntropy}</span>
            <span className="stat-num cobalt">
              {formatDec(telemetry.boltzmannBitsPerMacrocell, 2, locale)} bits
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statDivergence}</span>
            <span className="stat-num">{formatInt(telemetry.hammingFromInitial, locale)}</span>
          </div>
        </div>

        <div className="chart-box">
          <div className="chart-title-row">
            <span>{copy.entropyChartTitle}</span>
            <span>
              29.94 → {formatDec(telemetry.boltzmannBitsPerMacrocell, 2, locale)} bits
            </span>
          </div>
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            width="100%"
            height="112"
            role="img"
            aria-label={copy.entropyChartTitle}
          >
            <line x1="16" y1={svgH - 16} x2={svgW - 16} y2={svgH - 16} stroke="var(--border-strong)" strokeWidth="1" />
            <line
              x1="16"
              y1={svgH - 16 - ((29.94 - minBits) / (maxBits - minBits)) * (svgH - 28)}
              x2={svgW - 16}
              y2={svgH - 16 - ((29.94 - minBits) / (maxBits - minBits)) * (svgH - 28)}
              stroke="var(--border-subtle)"
              strokeDasharray="4 4"
            />
            {history.length > 1 && (
              <polyline
                fill="none"
                stroke="var(--accent-cobalt)"
                strokeWidth="2.3"
                points={pointsAttr}
              />
            )}
          </svg>
        </div>

        <p className="benchmark-callout" style={{ marginBottom: 0 }}>
          {copy.landauerNote}
        </p>
      </div>
    </section>
  );
}
