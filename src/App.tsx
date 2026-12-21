// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useState } from 'react';
import { CoronagraphPowerLab } from './components/CoronagraphPowerLab';
import { HeaderMasthead, type ThemeMode } from './components/HeaderMasthead';
import { HeroObservatory } from './components/HeroObservatory';
import { PerfumeLab } from './components/PerfumeLab';
import { ProvenanceFooter } from './components/ProvenanceFooter';
import { ScalingGateLab } from './components/ScalingGateLab';
import { TheoremInspector } from './components/TheoremInspector';
import { WhisperLab } from './components/WhisperLab';
import type { Locale } from './data/evidence';
import { type ComputeEngineState, initComputeEngine } from './gpu/webgpuEngine';
import { TRANSLATIONS } from './i18n/translations';
import { isDeSubpath, resolveLocalePath } from './utils/paths';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{
    readonly outcome: 'accepted' | 'dismissed';
    readonly platform: string;
  }>;
}

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (isDeSubpath(path) || hash === '#de' || document.documentElement.lang === 'de') {
    return 'de';
  }
  return 'en';
}

function detectInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem('scientia-finita-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage errors under strict browser settings
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

const DEFAULT_CPU_ENGINE: ComputeEngineState = {
  backend: 'cpu',
  adapterLabel: 'Deterministic TypeScript Kernel',
  device: null,
  hppPipeline: null,
  whisperPipeline: null,
  coronagraphPipeline: null,
};

export function App() {
  const [locale, setLocale] = useState<Locale>(detectInitialLocale);
  const [theme, setTheme] = useState<ThemeMode>(detectInitialTheme);
  const [engine, setEngine] = useState<ComputeEngineState>(DEFAULT_CPU_ENGINE);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const copy = TRANSLATIONS[locale];

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      if ('prompt' in event && typeof event.prompt === 'function') {
        event.preventDefault();
        setInstallPrompt(event as BeforeInstallPromptEvent);
      }
    };
    const onInstalled = () => {
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    void initComputeEngine().then((resolved) => {
      if (mounted) {
        setEngine(resolved);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = copy.meta.documentTitle;
  }, [locale, copy.meta.documentTitle]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('scientia-finita-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const syncRoute = () => {
      setLocale(detectInitialLocale());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleSwitchLocale = (next: Locale) => {
    setLocale(next);
    if (typeof window !== 'undefined') {
      try {
        if (window.location.protocol === 'file:') {
          window.location.hash = next === 'de' ? '#de' : '';
        } else {
          const targetPath = resolveLocalePath(next, window.location.pathname);
          if (window.location.pathname !== targetPath) {
            window.history.pushState(null, '', targetPath + window.location.hash.replace(/^#de$/i, ''));
          }
        }
      } catch {
        // Ignore history push restrictions
      }
    }
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    } catch {
      setInstallPrompt(null);
    }
  };

  return (
    <>
      <HeaderMasthead
        locale={locale}
        copy={copy}
        theme={theme}
        backend={engine.backend}
        canInstallPwa={installPrompt !== null}
        onInstallPwa={() => {
          void handleInstallPwa();
        }}
        onSwitchLocale={handleSwitchLocale}
        onSwitchTheme={setTheme}
      />
      <main className="observatory-main">
        <HeroObservatory copy={copy.hero} />
        <PerfumeLab locale={locale} copy={copy.exp1} engine={engine} />
        <WhisperLab locale={locale} copy={copy.exp2} engine={engine} />
        <ScalingGateLab locale={locale} copy={copy.exp3} />
        <CoronagraphPowerLab locale={locale} copy={copy.exp4} />
        <TheoremInspector locale={locale} copy={copy.theorems} />
        <ProvenanceFooter monograph={copy.monograph} footer={copy.footer} />
      </main>
    </>
  );
}
