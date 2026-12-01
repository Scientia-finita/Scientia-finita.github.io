# Architectural & Epistemic Decisions (`Scientia-finita.github.io`)

## 1. No Number Without Proof (`src/data/evidence.ts` & `src/data/claims.test.ts`)
Every empirical benchmark and formal theorem count rendered in either the English (`/`) or German (`/de/`) observatory copy is defined once in `src/data/evidence.ts`, linked to its repository (`Scientia-finita/{proofs,automata,physics,gate}`) and bound to a 64-character SHA-256 hardware artifact digest (`public/artifacts/*.json`). Automated tests in `src/data/claims.test.ts` parse both localized object trees, verify 1-to-1 numeric parity across every translation key, cross-check `evidence.ts` directly against the JSON artifacts on disk, and verify key figures inside `paper/main.tex`.

## 2. Dual WebGPU Compute + Deterministic CPU Kernel Architecture
Real `.wgsl` compute shaders (`src/gpu/hppGas.wgsl`, `src/gpu/shiftedWave.wgsl`, `src/gpu/coronagraph.wgsl`) are compiled via `navigator.gpu` when available (`"WebGPU Compute Active"`). Because browsers in CI, older mobile devices, or privacy-hardened environments may disable WebGPU adapters, every simulation implements an exact, bit-compatible TypeScript counterpart (`src/physics/*.ts`, `"CPU Exact Kernel Active"`):
- `HppGas` uses zero floating-point operations in both `.wgsl` (`u32` bitmasks) and TypeScript (`Uint8Array` 16-state involution).
- `ShiftedWhisperSimulation` enforces `Math.fround()` on every arithmetic operation in TypeScript so CPU fallback reproduces IEEE-754 `binary32` half-ulp stagnation (`1/65,536 K` at `288 K`) identically to GPU `f32`.
- Dimensional Buckingham Pi derivation uses exact `BigInt` rational Gauss-Jordan RREF (`src/physics/rationalPi.ts`) with zero rounding error.

## 3. Zero External Bloat & Strict Content-Security-Policy
All fonts (`Source Serif 4` 400/600 and `IBM Plex Mono` 400) are self-hosted `.woff2` assets under `src/fonts/` with OFL-1.1 licenses. Zero external font CDNs, zero analytics scripts, and a strict `Content-Security-Policy` (`default-src 'self'`) ensure offline-ready archival longevity and complete visitor privacy.

## 4. Bilingual Static Entry Points (`/` and `/de/`)
Vite's multi-page Rollup configuration builds both `dist/index.html` (`lang="en"`) and `dist/de/index.html` (`lang="de"`), while client-side `History.pushState` and `#de` hash listeners switch languages instantaneously without resetting active simulation state.

## 5. Voice & Typographic Restraint
All English, German, and LaTeX prose avoids artificial academic jargon and forbids em-dashes (`U+2014` and LaTeX `---`), verified automatically in `src/data/claims.test.ts`.
