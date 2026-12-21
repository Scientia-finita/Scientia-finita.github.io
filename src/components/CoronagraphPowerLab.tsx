// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '../data/evidence';
import type { ObservatoryCopy } from '../i18n/translations';
import { type PhaseBitDepth, simulateCoronagraph } from '../physics/coronagraph';
import {
  evaluateTruthGate,
  exactSpiderTrinomialPower,
  expectedSpiderCountsAtN,
  SPIDER_TOTAL_N,
} from '../physics/statistics';

interface CoronagraphPowerLabProps {
  readonly locale: Locale;
  readonly copy: ObservatoryCopy['exp4'];
}

function phaseToRgb(phaseRad: number): readonly [number, number, number] {
  const norm = (phaseRad + Math.PI) / (2 * Math.PI); // [0, 1]
  // Cyclic twilight-observatory palette
  const angle = norm * 2 * Math.PI;
  const r = Math.round(125 + 110 * Math.sin(angle));
  const g = Math.round(115 + 95 * Math.sin(angle + 2.094));
  const b = Math.round(145 + 100 * Math.sin(angle + 4.188));
  return [r, g, b];
}

function logPsfToRgb(logVal: number): readonly [number, number, number] {
  // Map [-6.2, -0.8] -> [0, 1] magma-observatory colormap
  const t = Math.max(0, Math.min(1, (logVal + 6.2) / 5.4));
  if (t < 0.45) {
    const u = t / 0.45;
    return [Math.round(8 + 60 * u), Math.round(11 + 52 * u), Math.round(18 + 135 * u)];
  }
  if (t < 0.8) {
    const u = (t - 0.45) / 0.35;
    return [Math.round(68 + 175 * u), Math.round(63 + 75 * u), Math.round(153 - 95 * u)];
  }
  const u = (t - 0.8) / 0.2;
  return [Math.round(243 + 12 * u), Math.round(138 + 108 * u), Math.round(58 + 165 * u)];
}

function fmtPct(frac: number, digits: number, locale: Locale): string {
  const s = (frac * 100).toFixed(digits);
  return locale === 'de' ? `${s.replace('.', ',')} %` : `${s}%`;
}

export function CoronagraphPowerLab({ locale, copy }: CoronagraphPowerLabProps) {
  // Part A state: Finite-Bit Coronagraph
  const [bitDepth, setBitDepth] = useState<PhaseBitDepth>(64);
  const [injectPlanet, setInjectPlanet] = useState<boolean>(true);
  const pupilCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const psfCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Part B state: Exact Trinomial Power & Tango Truth Gate
  const [sampleN, setSampleN] = useState<number>(200);
  const [zeroLossMode, setZeroLossMode] = useState<boolean>(false);

  const corona = useMemo(() => simulateCoronagraph(bitDepth, injectPlanet, 128), [bitDepth, injectPlanet]);

  useEffect(() => {
    const pCanvas = pupilCanvasRef.current;
    const fCanvas = psfCanvasRef.current;
    if (!pCanvas || !fCanvas) return;
    const pCtx = pCanvas.getContext('2d');
    const fCtx = fCanvas.getContext('2d');
    if (!pCtx || !fCtx) return;

    const n = corona.fftSize;
    const pImg = pCtx.createImageData(n, n);
    const fImg = fCtx.createImageData(n, n);

    for (let i = 0; i < n * n; i++) {
      const off = i * 4;
      if ((corona.pupilMask[i] ?? 0) === 1) {
        const [r, g, b] = phaseToRgb(corona.pupilPhase[i] ?? 0);
        pImg.data[off] = r;
        pImg.data[off + 1] = g;
        pImg.data[off + 2] = b;
        pImg.data[off + 3] = 255;
      } else {
        pImg.data[off] = 10;
        pImg.data[off + 1] = 13;
        pImg.data[off + 2] = 20;
        pImg.data[off + 3] = 255;
      }

      const [fr, fg, fb] = logPsfToRgb(corona.log10Psf[i] ?? -7);
      fImg.data[off] = fr;
      fImg.data[off + 1] = fg;
      fImg.data[off + 2] = fb;
      fImg.data[off + 3] = 255;
    }

    pCtx.putImageData(pImg, 0, 0);
    fCtx.putImageData(fImg, 0, 0);

    // Draw discovery-zone reticle and planet marker on focal PSF canvas
    if (injectPlanet) {
      const [px, py] = corona.planetCoord;
      fCtx.strokeStyle = '#4ade80';
      fCtx.lineWidth = 1.1;
      fCtx.beginPath();
      fCtx.arc(px + 0.5, py + 0.5, 5.5, 0, 2 * Math.PI);
      fCtx.stroke();
    }
  }, [corona, injectPlanet]);

  const powerCurve = useMemo(() => {
    const pts: { readonly n: number; readonly p: number }[] = [];
    for (let n = 10; n <= SPIDER_TOTAL_N; n += 8) {
      pts.push({ n, p: exactSpiderTrinomialPower(n) });
    }
    pts.push({ n: SPIDER_TOTAL_N, p: exactSpiderTrinomialPower(SPIDER_TOTAL_N) });
    return pts;
  }, []);

  const gateEval = useMemo(() => {
    if (zeroLossMode) {
      const g = Math.max(1, Math.round(sampleN * 0.009));
      const l = Math.max(0, Math.round(sampleN * 0.006));
      return evaluateTruthGate(sampleN, g, l, 0);
    }
    const { gained, lost } = expectedSpiderCountsAtN(sampleN);
    return evaluateTruthGate(sampleN, gained, lost, 0);
  }, [sampleN, zeroLossMode]);

  // Power SVG layout
  const svgW = 460;
  const svgH = 175;
  const padL = 38;
  const padR = 16;
  const padT = 14;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const xOfN = (n: number) => padL + ((n - 10) / (SPIDER_TOTAL_N - 10)) * plotW;
  const yOfP = (p: number) => padT + plotH - Math.max(0, Math.min(1, p)) * plotH;

  const curvePoints = powerCurve.map((pt) => `${xOfN(pt.n).toFixed(1)},${yOfP(pt.p).toFixed(1)}`).join(' ');
  const p200 = exactSpiderTrinomialPower(200);
  const p668 = exactSpiderTrinomialPower(668);

  const verdictClass =
    gateEval.verdict === 'ship' ? 'safe' : gateEval.verdict === 'hold' ? 'amber' : 'cobalt';
  const verdictLabel =
    gateEval.verdict === 'ship'
      ? copy.verdictShip
      : gateEval.verdict === 'hold'
        ? copy.verdictHold
        : copy.verdictCannotTell;

  return (
    <section id="exp-coronagraph" className="experiment-section">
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
        <div className="exp4-grid">
          {/* Part A: Finite-Bit Coronagraph */}
          <div className="sub-panel">
            <h4>{copy.opticsHeading}</h4>
            <div className="toolbar-group" style={{ marginBottom: '0.75rem' }}>
              {([64, 8, 4, 2] as const).map((bits) => {
                const label =
                  bits === 64
                    ? copy.bit64Btn
                    : bits === 8
                      ? copy.bit8Btn
                      : bits === 4
                        ? copy.bit4Btn
                        : copy.bit2Btn;
                return (
                  <button
                    key={bits}
                    type="button"
                    className={`btn ${bitDepth === bits ? 'btn-active' : ''}`}
                    onClick={() => setBitDepth(bits)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <label
              className="mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.76rem',
                marginBottom: '0.75rem',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={injectPlanet}
                onChange={(e) => setInjectPlanet(e.target.checked)}
              />
              {copy.planetToggleLabel}
            </label>

            <div className="dual-canvas-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <div className="canvas-frame">
                <div className="panel-caption">
                  <strong style={{ fontSize: '0.7rem' }}>{copy.pupilMapLabel}</strong>
                </div>
                <canvas ref={pupilCanvasRef} width={128} height={128} className="sim-canvas" />
              </div>
              <div className="canvas-frame">
                <div className="panel-caption">
                  <strong style={{ fontSize: '0.7rem' }}>{copy.focalPsfLabel}</strong>
                </div>
                <canvas ref={psfCanvasRef} width={128} height={128} className="sim-canvas" />
              </div>
            </div>

            <div className="telemetry-strip" style={{ marginBottom: 0 }}>
              <div className="stat-tile">
                <span className="stat-label">{copy.statDarkContrast}</span>
                <span className="stat-num cobalt">10^{corona.meanDarkZoneLog10.toFixed(2)}</span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">{copy.statRmsPhase}</span>
                <span className="stat-num">{corona.rmsPhaseErrorRad.toFixed(3)} rad</span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">{copy.statPlanetSnr}</span>
                <span className={`stat-num ${corona.planetSnr >= 5 ? 'safe' : 'amber'}`}>
                  {injectPlanet ? `${corona.planetSnr.toFixed(1)}x` : 'Off'}
                </span>
              </div>
            </div>
          </div>

          {/* Part B: Exact Trinomial Statistical Power & Tango Gate */}
          <div className="sub-panel">
            <h4>{copy.powerHeading}</h4>

            <div className={`status-banner ${verdictClass}`} style={{ marginBottom: '0.75rem', width: '100%' }}>
              <span>●</span>
              <span>{verdictLabel}</span>
            </div>

            <div className="toolbar-group" style={{ marginBottom: '0.75rem' }}>
              <button
                type="button"
                className={`btn ${!zeroLossMode && sampleN === 30 ? 'btn-active' : ''}`}
                onClick={() => {
                  setZeroLossMode(false);
                  setSampleN(30);
                }}
              >
                {copy.presetN30}
              </button>
              <button
                type="button"
                className={`btn ${!zeroLossMode && sampleN === 200 ? 'btn-active' : ''}`}
                onClick={() => {
                  setZeroLossMode(false);
                  setSampleN(200);
                }}
              >
                {copy.presetN200}
              </button>
              <button
                type="button"
                className={`btn ${!zeroLossMode && sampleN === 668 ? 'btn-active' : ''}`}
                onClick={() => {
                  setZeroLossMode(false);
                  setSampleN(668);
                }}
              >
                {copy.presetN668}
              </button>
              <button
                type="button"
                className={`btn ${!zeroLossMode && sampleN === 1034 ? 'btn-active' : ''}`}
                onClick={() => {
                  setZeroLossMode(false);
                  setSampleN(1034);
                }}
              >
                {copy.presetN1034}
              </button>
              <button
                type="button"
                className={`btn ${zeroLossMode ? 'btn-active' : ''}`}
                onClick={() => {
                  setZeroLossMode(true);
                  setSampleN(668);
                }}
              >
                {copy.presetZeroLoss}
              </button>
            </div>

            <label className="slider-control" style={{ display: 'block', marginBottom: '0.75rem' }}>
              <div className="slider-head">
                <span>{copy.sampleSliderLabel}</span>
                <strong>N = {sampleN.toLocaleString(locale === 'de' ? 'de-DE' : 'en-US')}</strong>
              </div>
              <input
                type="range"
                min={10}
                max={SPIDER_TOTAL_N}
                step={1}
                value={sampleN}
                onChange={(e) => setSampleN(Number(e.target.value))}
              />
            </label>

            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              width="100%"
              height="175"
              role="img"
              aria-label={copy.powerCurveCaption}
            >
              {/* 80% target power reference line */}
              <line
                x1={padL}
                y1={yOfP(0.8)}
                x2={padL + plotW}
                y2={yOfP(0.8)}
                stroke="var(--accent-safe)"
                strokeDasharray="4 4"
              />
              <text
                x={padL + 4}
                y={yOfP(0.8) - 4}
                fill="var(--accent-safe)"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="9.5"
              >
                80.0% target (N=668)
              </text>

              {/* Axes */}
              <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="var(--border-strong)" />
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="var(--border-strong)" />

              {/* Power curve */}
              <polyline fill="none" stroke="var(--accent-cobalt)" strokeWidth="2.2" points={curvePoints} />

              {/* Landmark N=200 (26.9%) and N=668 (80.0%) */}
              <circle cx={xOfN(200)} cy={yOfP(p200)} r="3.8" fill="var(--accent-amber)" />
              <text
                x={xOfN(200) + 6}
                y={yOfP(p200) + 11}
                fill="var(--accent-amber)"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="9.5"
              >
                N=200 (26.9%)
              </text>

              <circle cx={xOfN(668)} cy={yOfP(p668)} r="3.8" fill="var(--accent-safe)" />

              {/* Current cursor */}
              <line
                x1={xOfN(sampleN)}
                y1={padT}
                x2={xOfN(sampleN)}
                y2={padT + plotH}
                stroke="var(--ink-muted)"
                strokeDasharray="3 3"
              />
              <circle
                cx={xOfN(sampleN)}
                cy={yOfP(gateEval.detectionPower)}
                r="5"
                fill="var(--accent-cobalt)"
              />
            </svg>

            <div className="telemetry-strip" style={{ marginBottom: 0 }}>
              <div className="stat-tile">
                <span className="stat-label">{copy.statPower}</span>
                <span className={`stat-num ${gateEval.detectionPower >= 0.8 ? 'safe' : 'amber'}`}>
                  {fmtPct(gateEval.detectionPower, 1, locale)}
                </span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">{copy.statTangoCi}</span>
                <span className="stat-num">
                  [{fmtPct(gateEval.tangoCi[0], 1, locale)}, {fmtPct(gateEval.tangoCi[1], 1, locale)}]
                </span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">{copy.statCounts}</span>
                <span className="stat-num">
                  {gateEval.lost} / {gateEval.gained}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
