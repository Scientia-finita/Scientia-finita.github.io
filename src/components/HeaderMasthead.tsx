// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import type { Locale } from '../data/evidence';
import { type ComputeBackend, getBackendBadgeLabel } from '../gpu/webgpuEngine';
import type { ObservatoryCopy } from '../i18n/translations';

export type ThemeMode = 'light' | 'dark';

interface HeaderMastheadProps {
  readonly locale: Locale;
  readonly copy: ObservatoryCopy;
  readonly theme: ThemeMode;
  readonly backend: ComputeBackend;
  readonly canInstallPwa: boolean;
  readonly onInstallPwa: () => void;
  readonly onSwitchLocale: (next: Locale) => void;
  readonly onSwitchTheme: (next: ThemeMode) => void;
}

export function HeaderMasthead({
  locale,
  copy,
  theme,
  backend,
  canInstallPwa,
  onInstallPwa,
  onSwitchLocale,
  onSwitchTheme,
}: HeaderMastheadProps) {
  const badgeText = getBackendBadgeLabel(backend);

  return (
    <header className="masthead">
      <div className="masthead-inner">
        <a href="./" className="brand-block">
          <span className="brand-name">Scientia Finita</span>
          <span className="brand-sub">{copy.meta.orgSubtitle}</span>
        </a>

        <div className="masthead-controls">
          <nav className="nav-links" aria-label="Primary sections">
            <a href="#exp-perfume">{copy.nav.experiments}</a>
            <a href="#theorems">{copy.nav.proofs}</a>
            <a href="#monograph">{copy.nav.monograph}</a>
            <a href="#provenance">{copy.nav.provenance}</a>
          </nav>

          {canInstallPwa ? (
            <button type="button" className="btn" onClick={onInstallPwa}>
              {copy.nav.installAppLabel}
            </button>
          ) : null}

          <div className="compute-badge" role="status" aria-live="polite">
            <span className={`compute-dot ${backend === 'webgpu' ? 'gpu' : 'cpu'}`} />
            <span>{badgeText}</span>
          </div>

          <div className="segmented-pill" role="group" aria-label={copy.nav.langSwitchLabel}>
            <button
              type="button"
              className={locale === 'en' ? 'active' : ''}
              onClick={() => onSwitchLocale('en')}
              aria-pressed={locale === 'en'}
            >
              EN
            </button>
            <button
              type="button"
              className={locale === 'de' ? 'active' : ''}
              onClick={() => onSwitchLocale('de')}
              aria-pressed={locale === 'de'}
            >
              DE
            </button>
          </div>

          <div className="segmented-pill" role="group" aria-label="Color theme">
            <button
              type="button"
              className={theme === 'light' ? 'active' : ''}
              onClick={() => onSwitchTheme('light')}
              aria-pressed={theme === 'light'}
            >
              {copy.nav.lightTheme}
            </button>
            <button
              type="button"
              className={theme === 'dark' ? 'active' : ''}
              onClick={() => onSwitchTheme('dark')}
              aria-pressed={theme === 'dark'}
            >
              {copy.nav.darkTheme}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
