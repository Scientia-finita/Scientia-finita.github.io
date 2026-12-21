// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { AUTHOR, REPOS } from '../data/evidence';
import type { ObservatoryCopy } from '../i18n/translations';
import { resolvePublicAsset } from '../utils/paths';

interface ProvenanceFooterProps {
  readonly monograph: ObservatoryCopy['monograph'];
  readonly footer: ObservatoryCopy['footer'];
}

export function ProvenanceFooter({ monograph, footer }: ProvenanceFooterProps) {
  const paperHref = resolvePublicAsset('paper/scientia-finita-monograph.pdf');
  return (
    <>
      <section id="monograph" className="experiment-section">
        <div className="monograph-card">
          <p className="eyebrow">{monograph.eyebrow}</p>
          <h2 className="experiment-title" style={{ maxWidth: '38ch' }}>
            {monograph.title}
          </h2>
          <p className="experiment-subtitle">{monograph.subtitle}</p>
          <p style={{ maxWidth: '68ch', color: 'var(--ink-secondary)', margin: '0 0 1.2rem' }}>
            {monograph.body}
          </p>

          <div className="toolbar-group">
            <a
              className="btn btn-primary"
              href={paperHref}
              target="_blank"
              rel="noreferrer"
            >
              {monograph.openPdfBtn}
            </a>
            <a className="btn" href={REPOS.web} target="_blank" rel="noreferrer">
              {monograph.viewTexSourceNote} ↗
            </a>
          </div>

          <div className="chapters-grid">
            {monograph.chapters.map((ch) => (
              <div key={ch.num} className="chapter-item">
                <span className="chapter-num">Chapter {ch.num}</span>
                <h4>{ch.title}</h4>
                <p>{ch.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer id="provenance" className="provenance-footer">
        <h3 className="experiment-title" style={{ fontSize: '1.35rem' }}>
          {footer.provenanceTitle}
        </h3>
        <p style={{ maxWidth: '72ch', color: 'var(--ink-secondary)', margin: '0.35rem 0 0' }}>
          {footer.provenanceIntro}
        </p>

        <div className="artifact-grid">
          {footer.artifacts.map((art) => (
            <div key={art.sha256} className="artifact-card">
              <strong style={{ display: 'block', fontSize: '0.95rem', marginBottom: '0.25rem' }}>
                {art.name}
              </strong>
              <span style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>{art.hardware}</span>
              <div className="hash-line">SHA-256: {art.sha256}</div>
              <div className="toolbar-group">
                <a
                  className="mono"
                  style={{ fontSize: '0.74rem' }}
                  href={resolvePublicAsset(art.jsonUrl)}
                  target="_blank"
                  rel="noreferrer"
                >
                  JSON Artifact ↗
                </a>
                <a className="mono" style={{ fontSize: '0.74rem' }} href={art.repoUrl} target="_blank" rel="noreferrer">
                  GitHub Repo ↗
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <div>
            <span>{footer.authorLine} </span>
            <a href={AUTHOR.website} rel="author">
              {AUTHOR.name}
            </a>{' '}
            ·{' '}
            <a href={AUTHOR.githubUrl} target="_blank" rel="noreferrer">
              {AUTHOR.githubHandle}
            </a>{' '}
            ·{' '}
            <a href={AUTHOR.orcidUrl} target="_blank" rel="noreferrer">
              ORCID {AUTHOR.orcid}
            </a>{' '}
            ·{' '}
            <a href={AUTHOR.coauthorGithubUrl} target="_blank" rel="noreferrer">
              github.com/nubabanu
            </a>{' '}
            ·{' '}
            <a href={AUTHOR.zenodoUrl} target="_blank" rel="noreferrer">
              DOI {AUTHOR.zenodoDoi}
            </a>{' '}
            ·{' '}
            <a href={REPOS.org} target="_blank" rel="noreferrer">
              GitHub ({AUTHOR.organization})
            </a>
          </div>
          <div>{footer.licenseNote}</div>
        </div>
      </footer>
    </>
  );
}
