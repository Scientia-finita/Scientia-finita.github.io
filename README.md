# Scientia Finita: Interactive WebGPU Observatory & Companion Monograph

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24733979.svg)](https://doi.org/10.5281/zenodo.24733979)

**Authors:** [Zuhal Karadavut](https://zuhalsicimkaradavut.com) (`@zuhalsicim`, [ORCID 0009-0008-0228-3282](https://orcid.org/0009-0008-0228-3282)) & [Yücel Numan Karadavut](https://github.com/nubabanu) (`@nubabanu`)  
**Organization:** [Scientia Finita](https://github.com/Scientia-finita) · **Live Observatory:** [scientia-finita.github.io](https://scientia-finita.github.io/) · **Mirror:** [Hugging Face Space `ZuhalSicim/scientia-finita`](https://huggingface.co/spaces/ZuhalSicim/scientia-finita) · **Archival DOI:** [`10.5281/zenodo.24733979`](https://doi.org/10.5281/zenodo.24733979)

Flagship bilingual (`EN` / `DE`) interactive WebGPU observatory and 8-page executable LaTeX monograph for **Scientia Finita**: constructive physics, machine-checked Lean 4 proofs (`55` constructive theorems across `7` modules, `0` `sorry`, `0` `Classical.choice`), and honest numerical and statistical computation without synthetic infinities.

## Interactive Laboratories

1. **Experiment 1: Perfume in a Room (*Time & Heat*)**
   - Live 2D reversible Margolus `HppGas` (`256 x 128` torus, `0` floats, `8,258` conserved particles) backed by `src/gpu/hppGas.wgsl` and `src/physics/hppGas.ts`.
   - Demonstrates why coarse-grained Boltzmann entropy rises (`29.94` to `46.49` bits/macrocell) while microscopic information loss remains `0.0` bits, returning all particles to the left bottle on exact time reversal (`0` stranded) unless a 1-bit butterfly perturbation breaks microscopic correlations.
2. **Experiment 2: A Whisper in Warm Air (*Numbers on Silicon*)**
   - Side-by-side 2D wave/thermal field at `288 K` comparing standard IEEE-754 `float32` (`T = 288 K + dT`, where a `0.00001 K` whisper below `half-ulp = 1/65,536 K` loses `100.0%` of its signal on step 1) against Constructive Shifted `float32` (`u = T - 288 K`, preserving `1e-6` accuracy at `1.90x` the speed of `float64`), backed by `src/gpu/shiftedWave.wgsl`.
3. **Experiment 3: Double the Thickness, Four Times the Wait (*Scale & Honest AI*)**
   - Interactive slab-cooling explorer (`1 mm` to `8 mm`) with live `BigInt` exact rational (`Q`) Gauss-Jordan RREF (`0` rounding error) deriving Fourier (`Fo`) and Biot (`Bi`) numbers, plus a runtime `CertifiedPredictor` safety gate that falls back to the exact Robin-Fourier solver outside the `1..3 mm` training box (`0` untrusted surrogate escapes).
4. **Experiment 4: Hiding a Star & Flipping a Coin in the Dark (*Light & Proof*)**
   - Finite-bit coronagraph pupil phase mask quantizer (`64-bit`, `8-bit`, `4-bit`, `2-bit`) paired with an exact unconditional trinomial McNemar statistical power curve (`26.9%` power at `N = 200` vs `80.0%` power at `N = 668` across `1,034` paired Spider items) and live 95% Tango score confidence intervals (`Ship` / `Hold` / `Cannot Tell`).
5. **Interactive Lean 4 Theorem Inspector & 8-Page Monograph**
   - Filterable registry of constructive `Lean 4 v4.36.0` theorems plus self-contained LaTeX source (`paper/main.tex`) compiled to `public/paper/scientia-finita-monograph.pdf`.

## Local Development & Verification

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run build
```

## Related Repositories

- [`Scientia-finita/proofs`](https://github.com/Scientia-finita/proofs): `Lean 4 v4.36.0` constructive formalization (`55` theorems, `0` `sorry`, `0` `Classical.choice`).
- [`Scientia-finita/automata`](https://github.com/Scientia-finita/automata): Rust 64-bit SWAR (`182.11 Gcells/s`), reversible `Rule 30R` (`94.96 Gcells/s`), 2D `HppGas` (`15.76 Gsites/s`), and Landauer erasure audit.
- [`Scientia-finita/physics`](https://github.com/Scientia-finita/physics): GPU shifted precision (`RTX 3050`, CUDA `13.0`) and exact rational (`Q`) dimensional scaling.
- [`Scientia-finita/gate`](https://github.com/Scientia-finita/gate): `CertifiedPredictor` runtime guards, Tango score intervals, and exact trinomial power sizing.

## License

MIT License (code) and SIL Open Font License 1.1 (self-hosted `Source Serif 4` and `IBM Plex Mono`).
