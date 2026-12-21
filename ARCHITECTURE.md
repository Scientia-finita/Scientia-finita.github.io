# Architecture (`Scientia-finita.github.io`)

## Overview

`Scientia-finita.github.io` is a zero-CDN, offline-capable bilingual (`/` English, `/de/` German) React 19 + TypeScript 6 + WebGPU observatory paired with an 8-page LaTeX monograph (`paper/main.tex`).

## Module Layout

```text
src/data/
  ├── evidenceTypes.ts          (Locale, VerifiedClaim, REPOS, AUTHOR, ARTIFACT_HASHES)
  ├── evidenceAutomata.ts       (Lean 4 proof counts + SWAR / Rule 30R / HppGas / Landauer claims)
  ├── evidencePhysicsGate.ts    (RTX 3050 / L4 / T4 GPU stencil & CG + Pi scaling + Spider power claims)
  ├── evidence.ts               (Unified `EVIDENCE_REGISTRY` and localized lookup helper `c(id, locale)`)
  ├── theorems.ts               (7 Lean 4.36.0 modules and featured machine-checked theorem signatures)
  └── claims.test.ts            (Vitest audit cross-checking EN, DE, JSON artifacts, HTML CSP, and main.tex)

src/physics/                    (Bit-exact deterministic CPU kernels & Vitest suite `physics.test.ts`)
  ├── hppGas.ts                 (Zero-float 16-state Margolus HppGas involution & Boltzmann entropy)
  ├── shiftedThermal.ts         (`Math.fround()` binary32 deadzone vs shifted perturbation wave solver)
  ├── rationalPi.ts             (Exact `BigInt` rational Gauss-Jordan RREF nullspace basis)
  ├── scaling.ts                (Robin-Fourier cooling curve & `CertifiedPredictor` out-of-box fallback)
  ├── coronagraph.ts            (Finite-bit pupil phase quantization & focal-plane PSF contrast)
  └── statistics.ts             (Exact trinomial McNemar power & 95% Tango score intervals)

src/gpu/                        (WebGPU `.wgsl` compute shaders + adapter probe `webgpuEngine.ts`)
src/i18n/                       (Modular `types.ts`, `en.ts`, `de.ts`, and `translations.ts`)
src/components/                 (Masthead, Hero, 4 Interactive Labs, Theorem Inspector, Provenance Footer)
src/styles/                     (Modular `tokens-layout.css`, `labs-provenance.css`, `observatory.css`)
```

## Epistemic & Security Invariants

1. **No Number Without Proof (`src/data/claims.test.ts`):** Every number appearing in `TRANSLATIONS.en` and `TRANSLATIONS.de` is extracted, normalized across English (`1,016.9`) and German (`1.016,9`) punctuation, checked for exact 1-to-1 EN/DE parity, traced to `EVIDENCE_REGISTRY`, and cross-checked against `public/artifacts/*.json` SHA-256 payloads and `paper/main.tex`.
2. **Strict Content-Security-Policy:** `index.html` and `de/index.html` enforce `default-src 'self'` without `'unsafe-inline'` in `script-src`; `claims.test.ts` recomputes the base64 SHA-256 digest of the inline `application/ld+json` block and verifies that it matches the CSP header token byte-for-byte.
3. **Offline PWA Asset Injection (`scripts/inject-sw-assets.mjs`):** After `vite build`, hashed bundle paths are injected into `dist/sw.js` so the entire observatory and PDF monograph run offline.
