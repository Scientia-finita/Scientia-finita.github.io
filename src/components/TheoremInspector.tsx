// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { useState } from 'react';
import type { Locale } from '../data/evidence';
import { FEATURED_THEOREMS, PROOF_MODULES, type ProofModuleId } from '../data/theorems';
import type { ObservatoryCopy } from '../i18n/translations';

interface TheoremInspectorProps {
  readonly locale: Locale;
  readonly copy: ObservatoryCopy['theorems'];
}

export function TheoremInspector({ locale, copy }: TheoremInspectorProps) {
  const [selectedModule, setSelectedModule] = useState<ProofModuleId | 'ALL'>('ALL');
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(() => new Set(['light-cone', 'stagnation-deadzone']));

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const visibleTheorems =
    selectedModule === 'ALL'
      ? FEATURED_THEOREMS
      : FEATURED_THEOREMS.filter((t) => t.module === selectedModule);

  const selectedModuleInfo =
    selectedModule === 'ALL' ? null : PROOF_MODULES.find((m) => m.id === selectedModule) ?? null;

  return (
    <section id="theorems" className="experiment-section">
      <div className="experiment-header">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h2 className="experiment-title">{copy.title}</h2>
        <div className="prose-block">
          <p>{copy.lead}</p>
        </div>
      </div>

      <div className="module-pills" role="tablist" aria-label="Lean 4 Proof Modules">
        <button
          type="button"
          className={`btn ${selectedModule === 'ALL' ? 'btn-active' : ''}`}
          onClick={() => setSelectedModule('ALL')}
        >
          {copy.allModulesBtn}
        </button>
        {PROOF_MODULES.map((mod) => (
          <button
            key={mod.id}
            type="button"
            className={`btn ${selectedModule === mod.id ? 'btn-active' : ''}`}
            onClick={() => setSelectedModule(mod.id)}
          >
            {mod.id} ({mod.theoremCount})
          </button>
        ))}
      </div>

      {selectedModuleInfo && (
        <div className="creed-box" style={{ marginBottom: '1.1rem' }}>
          <p className="creed-title">
            {selectedModuleInfo.id} · {locale === 'de' ? selectedModuleInfo.titleDe : selectedModuleInfo.titleEn}
          </p>
          <p className="creed-body">
            {locale === 'de' ? selectedModuleInfo.summaryDe : selectedModuleInfo.summaryEn}
          </p>
        </div>
      )}

      <div className="theorem-list">
        {visibleTheorems.map((thm) => {
          const isOpen = expandedIds.has(thm.id);
          return (
            <article key={thm.id} className="theorem-card">
              <div className="theorem-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                  <span className="theorem-module-tag">{thm.module}</span>
                  <span className="theorem-lean-id">{thm.leanName}</span>
                </div>
                <span className="compute-badge" style={{ fontSize: '0.68rem' }}>
                  {copy.constructiveBadge}
                </span>
              </div>

              <h3 className="theorem-title">{locale === 'de' ? thm.titleDe : thm.titleEn}</h3>
              <p style={{ margin: '0 0 0.75rem', color: 'var(--ink-secondary)', fontSize: '0.98rem' }}>
                {locale === 'de' ? thm.explanationDe : thm.explanationEn}
              </p>

              <div className="toolbar-group">
                <button type="button" className="btn" onClick={() => toggleExpanded(thm.id)}>
                  {isOpen ? copy.collapseLabel : copy.expandLabel}
                </button>
                <a className="btn" href={thm.experimentLink}>
                  {copy.jumpToLab}
                </a>
                <a className="btn" href={thm.repoUrl} target="_blank" rel="noreferrer">
                  {copy.viewInRepo} ↗
                </a>
              </div>

              {isOpen && (
                <pre className="lean-code-block">
                  <code>{thm.signature}</code>
                </pre>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
