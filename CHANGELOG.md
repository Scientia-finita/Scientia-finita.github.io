# Changelog

All notable changes to `Scientia-finita.github.io` are documented in this file.

## [1.2.0] - 2026-12-21

### Added
- Added `NOTICE`, `ARCHITECTURE.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`, `.github/pull_request_template.md`, and `scripts/check_spdx.py`.
- Enforced two-line `Apache-2.0` SPDX headers across all TypeScript, React, WGSL, CSS, JavaScript, and Python files.
- Hardened `.github/workflows/deploy.yml` with job-scoped `pages: write` / `id-token: write` permissions, `actions/dependency-review-action`, `scripts/check_spdx.py`, and `zizmor` workflow security checks, plus coupled ecosystem groups in `.github/dependabot.yml`.
- Documented cross-suite integration with `vericore`, `invaria`, and `physdeck` (`v1.2.0`).

### Changed
- Unified source-code license from `MIT` to `Apache-2.0` across `LICENSE`, `package.json`, `package-lock.json`, `CITATION.cff`, `.zenodo.json`, and localized observatory footer notes (preserving `OFL-1.1` for self-hosted fonts).
- Modularized `src/data/evidence.ts` into `evidenceTypes.ts`, `evidenceAutomata.ts`, `evidencePhysicsGate.ts`, and `evidence.ts`; split `src/i18n/translations.ts` into `types.ts`, `en.ts`, `de.ts`, and `translations.ts`; and split `src/styles/observatory.css` into `tokens-layout.css`, `labs-provenance.css`, and `observatory.css` so every handwritten file stays under 610 lines.
- Focused cross-architecture `NVIDIA L4 24GB` and `Tesla T4 16GB` observatory claims and companion monograph tables on Ada `48 MB` L2 vs `4096 x 4096` GDDR6 DRAM shifted-stencil scaling (`8.33` vs `1.75 Gsites/s`) and 1-sweep mixed-precision Krylov Conjugate Gradient defect correction (`2.37e-11` relative error).

## [1.1.0] - 2026-12-20

### Added
- Bilingual (`EN` / `DE`) interactive WebGPU and deterministic CPU observatory across four experiments, filterable 55-theorem Lean 4.36.0 inspector, offline PWA service worker, and 8-page executable LaTeX monograph.
