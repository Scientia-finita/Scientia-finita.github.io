// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { useMemo, useState } from 'react';
import type { Locale } from '../data/evidence';
import type { ObservatoryCopy } from '../i18n/translations';
import { computeThermalPiAudit } from '../physics/rationalPi';
import {
  buildThicknessCurve,
  EVAL_MAX_MM,
  evaluateCoolingPoint,
  TRAIN_BOX_MAX_MM,
  TRAIN_BOX_MIN_MM,
} from '../physics/scaling';

interface ScalingGateLabProps {
  readonly locale: Locale;
  readonly copy: ObservatoryCopy['exp3'];
}

function fmtNum(v: number, digits: number, locale: Locale): string {
  const s = v.toFixed(digits);
  return locale === 'de' ? s.replace('.', ',') : s;
}

export function ScalingGateLab({ locale, copy }: ScalingGateLabProps) {
  const [thicknessMm, setThicknessMm] = useState<number>(4.8);
  const [mouldTempC, setMouldTempC] = useState<number>(45);
  const [showRref, setShowRref] = useState<boolean>(false);

  const curve = useMemo(() => buildThicknessCurve(mouldTempC, 71), [mouldTempC]);
  const point = useMemo(() => evaluateCoolingPoint(thicknessMm, mouldTempC), [thicknessMm, mouldTempC]);
  const piAudit = useMemo(() => computeThermalPiAudit(), []);

  // SVG layout
  const svgW = 680;
  const svgH = 240;
  const padL = 48;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const maxTimeSec = Math.max(
    120,
    ...curve.map((c) => Math.max(c.exactSec, c.naiveSec, c.piModelSec)),
  );

  const xOf = (s: number) => padL + ((s - TRAIN_BOX_MIN_MM) / (EVAL_MAX_MM - TRAIN_BOX_MIN_MM)) * plotW;
  const yOf = (sec: number) => padT + plotH - Math.min(1, Math.max(0, sec / maxTimeSec)) * plotH;

  const exactPoly = curve.map((c) => `${xOf(c.thicknessMm).toFixed(1)},${yOf(c.exactSec).toFixed(1)}`).join(' ');
  const naivePoly = curve.map((c) => `${xOf(c.thicknessMm).toFixed(1)},${yOf(c.naiveSec).toFixed(1)}`).join(' ');
  const piPoly = curve.map((c) => `${xOf(c.thicknessMm).toFixed(1)},${yOf(c.piModelSec).toFixed(1)}`).join(' ');

  const trainBoxW = xOf(TRAIN_BOX_MAX_MM) - xOf(TRAIN_BOX_MIN_MM);
  const cursorX = xOf(thicknessMm);

  return (
    <section id="exp-scaling" className="experiment-section">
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
          <div
            className={`status-banner ${point.gateMode === 'certified_surrogate' ? 'safe' : 'amber'}`}
            role="status"
            aria-live="polite"
          >
            <span>●</span>
            <span>
              {point.gateMode === 'certified_surrogate' ? copy.gateSurrogateBadge : copy.gateFallbackBadge}
            </span>
          </div>

          <div className="toolbar-group">
            <button
              type="button"
              className={`btn ${thicknessMm <= 3.0 ? 'btn-active' : ''}`}
              onClick={() => setThicknessMm(2.0)}
            >
              s = 2.0 mm (In Box)
            </button>
            <button
              type="button"
              className={`btn ${thicknessMm >= 5.5 ? 'btn-active' : ''}`}
              onClick={() => setThicknessMm(6.0)}
            >
              s = 6.0 mm (Thick Wall)
            </button>
          </div>
        </div>

        <div className="slider-grid">
          <label className="slider-control">
            <div className="slider-head">
              <span>{copy.thicknessSliderLabel}</span>
              <strong>{fmtNum(thicknessMm, 1, locale)} mm</strong>
            </div>
            <input
              type="range"
              min={TRAIN_BOX_MIN_MM}
              max={EVAL_MAX_MM}
              step={0.1}
              value={thicknessMm}
              onChange={(e) => setThicknessMm(Number(e.target.value))}
            />
          </label>

          <label className="slider-control">
            <div className="slider-head">
              <span>{copy.mouldTempSliderLabel}</span>
              <strong>{fmtNum(mouldTempC, 0, locale)} C</strong>
            </div>
            <input
              type="range"
              min={25}
              max={75}
              step={1}
              value={mouldTempC}
              onChange={(e) => setMouldTempC(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="chart-box">
          <div className="chart-title-row">
            <span>{copy.chartTitle}</span>
            <div className="legend-row">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-cobalt)' }} />
                {copy.legendExact}
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-amber)' }} />
                {copy.legendNaive}
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-safe)' }} />
                {copy.legendPi}
              </span>
            </div>
          </div>

          <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" height="240" role="img" aria-label={copy.chartTitle}>
            {/* Shaded 1..3 mm factory training box */}
            <rect
              x={padL}
              y={padT}
              width={trainBoxW}
              height={plotH}
              fill="var(--accent-safe-soft)"
              stroke="var(--accent-safe)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={padL + 8}
              y={padT + 15}
              fill="var(--accent-safe)"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="10.5"
            >
              {copy.trainingBoxLabel}
            </text>

            {/* Axes */}
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="var(--border-strong)" />
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="var(--border-strong)" />

            {[1, 2, 3, 4, 5, 6, 7, 8].map((mm) => (
              <g key={mm}>
                <line
                  x1={xOf(mm)}
                  y1={padT + plotH}
                  x2={xOf(mm)}
                  y2={padT + plotH + 5}
                  stroke="var(--border-strong)"
                />
                <text
                  x={xOf(mm)}
                  y={svgH - 10}
                  textAnchor="middle"
                  fill="var(--ink-muted)"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="10"
                >
                  {mm}mm
                </text>
              </g>
            ))}

            {/* Curves */}
            <polyline fill="none" stroke="var(--accent-cobalt)" strokeWidth="2.6" points={exactPoly} />
            <polyline
              fill="none"
              stroke="var(--accent-amber)"
              strokeWidth="2.2"
              strokeDasharray="6 4"
              points={naivePoly}
            />
            <polyline
              fill="none"
              stroke="var(--accent-safe)"
              strokeWidth="2.2"
              strokeDasharray="2 4"
              points={piPoly}
            />

            {/* Interactive thickness cursor */}
            <line
              x1={cursorX}
              y1={padT}
              x2={cursorX}
              y2={padT + plotH}
              stroke="var(--ink-muted)"
              strokeDasharray="3 3"
            />
            <circle cx={cursorX} cy={yOf(point.exactSec)} r="4.5" fill="var(--accent-cobalt)" />
            <circle cx={cursorX} cy={yOf(point.naiveSec)} r="4.5" fill="var(--accent-amber)" />
            <circle cx={cursorX} cy={yOf(point.piModelSec)} r="4" fill="var(--accent-safe)" />
          </svg>
        </div>

        <div className="telemetry-strip">
          <div className="stat-tile">
            <span className="stat-label">{copy.statExactTime}</span>
            <span className="stat-num cobalt">{fmtNum(point.exactSec, 1, locale)} s</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statNaiveTime}</span>
            <span className={`stat-num ${point.naiveRelErrorPct > 15 ? 'amber' : ''}`}>
              {fmtNum(point.naiveSec, 1, locale)} s ({fmtNum(point.naiveRelErrorPct, 1, locale)}%)
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statPiTime}</span>
            <span className="stat-num safe">
              {fmtNum(point.piModelSec, 1, locale)} s ({fmtNum(point.piRelErrorPct, 2, locale)}%)
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">{copy.statCertifiedOut}</span>
            <span className="stat-num safe">{fmtNum(point.certifiedSec, 1, locale)} s</span>
          </div>
        </div>

        <button type="button" className="btn" onClick={() => setShowRref((v) => !v)}>
          {showRref ? copy.rrefToggleHide : copy.rrefToggleShow}
        </button>

        {showRref && (
          <div className="rref-drawer">
            <p className="mono" style={{ fontSize: '0.75rem', margin: '0 0 0.4rem', color: 'var(--ink-secondary)' }}>
              {copy.rrefCaption}
            </p>
            <table className="mono-table">
              <thead>
                <tr>
                  <th>Dim \ Var</th>
                  {piAudit.variableNames.map((v) => (
                    <th key={v}>{v}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {piAudit.rrefStrings.map((row, rIdx) => (
                  <tr key={piAudit.dimensionNames[rIdx]}>
                    <td>RREF[{piAudit.dimensionNames[rIdx]}]</td>
                    {row.map((cell, cIdx) => (
                      <td key={`${rIdx}-${cIdx}`}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: '0.65rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {piAudit.basisMonomials.map((m) => (
                <span key={m.symbol} className="compute-badge">
                  {m.symbol} = {m.formula} (|D·v| = {m.residualMaxAbs.toString()})
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
