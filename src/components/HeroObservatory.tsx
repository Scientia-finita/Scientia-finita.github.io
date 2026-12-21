// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import type { ObservatoryCopy } from '../i18n/translations';
import { resolvePublicAsset } from '../utils/paths';

interface HeroObservatoryProps {
  readonly copy: ObservatoryCopy['hero'];
}

export function HeroObservatory({ copy }: HeroObservatoryProps) {
  const paperHref = resolvePublicAsset('paper/scientia-finita-monograph.pdf');
  return (
    <section className="hero-section">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 className="hero-title">{copy.title}</h1>
      <p className="hero-lead">{copy.lead}</p>

      <div className="creed-box">
        <p className="creed-title">{copy.creedTitle}</p>
        <p className="creed-body">{copy.creedBody}</p>
      </div>

      <div className="hero-actions">
        <a className="btn btn-primary" href={paperHref} target="_blank" rel="noreferrer">
          {copy.readPaperCta}
        </a>
        <a className="btn" href="#exp-perfume">
          {copy.exploreLabsCta}
        </a>
        <a className="btn" href="#theorems">
          {copy.inspectProofsCta}
        </a>
      </div>

      <div className="metrics-grid">
        {copy.metrics.map((m) => (
          <article key={m.label} className="metric-card">
            <span className="metric-value">{m.value}</span>
            <span className="metric-label">{m.label}</span>
            <span className="metric-detail">{m.detail}</span>
            <a
              href={m.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="mono"
              style={{ fontSize: '0.72rem', marginTop: '0.3rem' }}
            >
              {m.repoUrl.replace('https://github.com/', '')} ↗
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
