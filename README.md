# Scientia Finita: Interactive WebGPU Observatory & Companion Monograph

[![Verify and Deploy Scientia Finita Observatory](https://github.com/Scientia-finita/Scientia-finita.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/Scientia-finita/Scientia-finita.github.io/actions/workflows/deploy.yml)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24733979.svg)](https://doi.org/10.5281/zenodo.24733979)

`Scientia-finita.github.io` is the bilingual (`EN` / `DE`) 60 FPS WebGPU and deterministic CPU simulation observatory and 8-page executable LaTeX monograph for **Scientia Finita**. Every interactive simulation pairs a live `.wgsl` compute shader with a bit-compatible TypeScript fallback solver, and every numeric claim rendered in English, German, or `paper/main.tex` is verified in Vitest (`src/data/claims.test.ts`) against SHA-256 hardware artifacts and 55 constructive `Lean 4.36.0` theorems (`0 sorry`, `0 Classical.choice`).

- **Live 60 FPS WebGPU Observatory:** [https://scientia-finita.github.io/](https://scientia-finita.github.io/) · [German Edition (`/de/`)](https://scientia-finita.github.io/de/) · [Hugging Face Mirror](https://huggingface.co/spaces/ZuhalSicim/scientia-finita)
- **Companion Failure Replay Lab (`physdeck v1.2.0`):** [https://zuhalsicimkaradavut.com/physdeck/](https://zuhalsicimkaradavut.com/physdeck/)
- **Authors:** [Zuhal Karadavut](https://zuhalsicimkaradavut.com) (`@zuhalsicim`, [ORCID 0009-0008-0228-3282](https://orcid.org/0009-0008-0228-3282)) & [Yücel Numan Karadavut](https://github.com/nubabanu) (`@nubabanu`) · **License:** `Apache-2.0` (code) and `OFL-1.1` (self-hosted fonts)

---

## Where Teams Use This & Connection to `vericore`, `invaria`, and `physdeck` (`v1.2.0`)

Research leads, physics/simulation engineers, and technical reviewers use `scientia-finita.github.io` to inspect discrete reversibility, floating-point stagnation deadzones, rational dimensional scaling, and finite-sample statistical power live in the browser without installing toolchains. Within the unified `v1.2.0` verification triangle:

- **[`physdeck` (`v1.2.0`)](https://github.com/zuhalsicim/physdeck)** ([live 60 FPS browser lab](https://zuhalsicimkaradavut.com/physdeck/)) extends these four foundational experiments into a seven-deck interactive failure-replay workbench accepting external `physdeck.trace.v1` JSON envelopes, BeamNG `.jbeam` vehicle meshes, and Vulkan `4 KB` page-aliasing traces via drag-and-drop and `#trace=<base64url>` permalinks.
- **[`vericore` (`v1.2.0`)](https://github.com/zuhalsicim/vericore)** ([live WASM studio](https://zuhalsicimkaradavut.com/vericore/)) compiles the formal Lean 4.36.0 `Finitum` proof modules and zero-unsafe Rust kernels showcased in the Theorem Inspector into a zero-dependency Rust/C11/WASM verification kernel emitting SARIF 2.1.0 certificates.
- **[`invaria` (`v1.2.0`)](https://github.com/zuhalsicim/invaria)** ([live Pyodide studio](https://zuhalsicimkaradavut.com/invaria/)) turns the mechanisms demonstrated in Experiments 2, 3, and 4 (`float32` stagnation, Krylov defect correction, thermal conservation fallback, Nyquist wave-optics propagation, and exact trinomial paired statistical power) into 22 automated Python CI gates.

---

## Five Interactive Observatory Modules

1. **Experiment 1: Perfume in a Room (*Time & Heat*)**
   2D reversible Margolus `HppGas` (`256 x 128` torus, `0` floats, `8,258` conserved particles) backed by `src/gpu/hppGas.wgsl` and `src/physics/hppGas.ts`. Coarse-grained Boltzmann entropy rises (`29.94` to `46.49` bits/macrocell) while microscopic bit loss remains `0.0` bits, returning all particles to the left bottle on exact reversal (`0` stranded) unless a 1-bit perturbation disrupts collision correlations (`49` stranded).
2. **Experiment 2: A Whisper in Warm Air (*Numbers on Silicon*)**
   Side-by-side 2D wave/thermal field at `288 K` comparing naive IEEE-754 `float32` (`T = 288 K + dT`, where a `0.00001 K` ripple inside the `1/65,536 K` half-ULP deadzone loses `100.0%` of its signal on step 1) against Constructive Shifted `float32` (`u = T - 288 K`, keeping `1e-6` accuracy at `1.90x` to `2.47x` speedup over `float64`), backed by `src/gpu/shiftedWave.wgsl` and `Math.fround()` CPU parity.
3. **Experiment 3: Double the Thickness, Four Times the Wait (*Scale & Certified Surrogates*)**
   Interactive slab-cooling explorer (`1 mm` to `8 mm`) executing live `BigInt` exact rational ($\mathbb{Q}$) Gauss-Jordan RREF (`0` rounding error) to extract Fourier (`Fo`) and Biot (`Bi`) invariants, paired with a `CertifiedPredictor` gate that hands control back to the exact Robin-Fourier solver outside the `1..3 mm` training box (`0` untrusted surrogate escapes).
4. **Experiment 4: Hiding a Star & Flipping a Coin in the Dark (*Light & Proof*)**
   Finite-bit coronagraph pupil phase mask quantizer (`64-bit`, `8-bit`, `4-bit`, `2-bit`, `src/gpu/coronagraph.wgsl`) paired with an exact unconditional trinomial McNemar statistical power curve (`26.9%` power at `N = 200` vs `80.0%` power at `N = 668` across `1,034` paired Spider items) and 95% Tango score confidence intervals (`Ship` / `Hold` / `Cannot Tell`).
5. **Interactive Lean 4 Theorem Inspector & 8-Page LaTeX Monograph**
   Filterable registry of all 55 constructive `Lean 4.36.0` theorems (`src/data/theorems.ts`) plus self-contained LaTeX source (`paper/main.tex`) compiled to [`public/paper/scientia-finita-monograph.pdf`](public/paper/scientia-finita-monograph.pdf).

---

## How It Compares to Existing Technical Publications & Explorable Sites

| Property | Static PDF Preprints | Notebook Dashboards (`Jupyter`, `Gradio`) | Ad-Hoc JS Physics Demos | `Scientia-finita.github.io` |
| :--- | :--- | :--- | :--- | :--- |
| **Claim-to-Artifact Binding** | Manual copy-paste into LaTeX | Unpinned cell outputs | Hardcoded magic numbers | **Vitest cross-checks every EN, DE, and LaTeX number against SHA-256 JSON artifacts** |
| **Execution & Offline Longevity** | Static figures only | Requires live Python server | Breaks when CDNs disappear | **60 FPS WebGPU + deterministic CPU fallback, PWA service worker, zero external CDNs** |
| **IEEE-754 `float32` Fidelity** | Not interactive | Host-dependent | JS `float64` hides `float32` bugs | **Explicit WGSL `f32` shaders + `Math.fround()` CPU rounding deadzone parity** |
| **Privacy & CSP Hardening** | N/A | Third-party scripts & iframes | Often uses inline scripts/fonts | **Strict `default-src 'self'`, SHA-256 CSP JSON-LD hash, self-hosted `OFL-1.1` `.woff2`** |

---

## Quickstart: Build and Verify Locally

Requires Node.js `>= 24.15.0` and `npm >= 11`:

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
python3 scripts/check_spdx.py
```

Start the local Vite development server:

```sh
npm run dev
```

---

## Companion `@Scientia-finita` Repositories

- [`Scientia-finita/proofs`](https://github.com/Scientia-finita/proofs): `Lean 4 v4.36.0` constructive formalization (`55` theorems, `0` `sorry`, `0` `Classical.choice`).
- [`Scientia-finita/automata`](https://github.com/Scientia-finita/automata): `#![forbid(unsafe_code)]` Rust 64-bit SWAR (`182.11 Gcells/s`), reversible `Rule 30R` (`94.96 Gcells/s`), 2D `HppGas` (`15.76 Gsites/s`), and $2^{16}$-state Landauer heat audit.
- [`Scientia-finita/physics`](https://github.com/Scientia-finita/physics): GPU shifted-precision stencils, 1-sweep mixed-precision Krylov defect correction (`2.37e-11` error), rational Buckingham-$\Pi$ surrogates, and wave optics across `NVIDIA L4 24GB`, `Tesla T4 16GB`, and `RTX 3050`.
- [`Scientia-finita/gate`](https://github.com/Scientia-finita/gate): `CertifiedPredictor` runtime guards, Tango score intervals, exact trinomial power sizing, PostgreSQL 17 `FORCE RLS`, and stateless `MCP v2`.

---

## Scope and Limits

- **Interactive 2D browser resolutions vs full GPU sweeps:** To sustain 60 FPS across laptops and mobile devices, the browser canvases evolve compact 2D grids (`256 x 128` for `HppGas`, interactive wave/thermal fields, and pupil grids), whereas the `1024 x 1024` and `4096 x 4096` datacenter GPU profiles are executed in `Scientia-finita/physics` and verified via committed JSON artifacts under `public/artifacts/`.
- **WebGPU adapter availability:** When a browser or headless runner disables `navigator.gpu`, `src/gpu/webgpuEngine.ts` automatically falls back to the deterministic TypeScript CPU kernels (`src/physics/*.ts`), preserving identical conservation laws and `Math.fround()` `binary32` rounding thresholds.

---

## License

Source code is licensed under the [Apache License, Version 2.0](LICENSE) (see [NOTICE](NOTICE)). Self-hosted `Source Serif 4` and `IBM Plex Mono` font files in `src/fonts/` are distributed under the SIL Open Font License 1.1 (`src/fonts/LICENSE-*.txt`).
