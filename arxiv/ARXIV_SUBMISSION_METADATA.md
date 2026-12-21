# arXiv Submission Metadata (`scientia-finita-arxiv.tar.gz`)

- **Upload File:** `C:\Users\nuba\.gemini\antigravity\scratch\scientia-finita-web\arxiv\scientia-finita-arxiv.tar.gz` (`pdflatex`, single flat `main.tex` with `\pdfoutput=1` on line 1, `0` Overfull boxes, `8` pages).
- **License Selection on arXiv:** `arXiv.org perpetual, non-exclusive license` (or `CC BY 4.0`).
- **Primary Category:** `cs.MS` (Computer Science - Mathematical Software)
- **Cross-List Categories:** `cs.LO` (Logic in Computer Science), `physics.comp-ph` (Computational Physics)

## Copy-Paste Fields for `https://arxiv.org/submit`

**Title:**
```text
Scientia Finita: Machine-Checked Proofs in Lean 4, Reversible Lattice Gases, and Certified GPU Kernels
```

**Authors:**
```text
Zuhal Karadavut, Yücel Numan Karadavut
```

**Abstract (1,189 characters, `< 1,920` arXiv limit, MathJax-safe):**
```text
Numerical simulations, quantized neural operators, and empirical model evaluations run on finite-bit hardware and finite sample sizes, yet their governing derivations routinely assume exact real arithmetic and asymptotic sample limits. In practice, IEEE-754 float32 state variables silently round away sub-ulp perturbations around ambient offsets, learned surrogates extrapolate unphysically outside training domains, and underpowered paired evaluations miss real regressions. We present Scientia Finita, an open-source mathematical-software and verification suite pairing 55 constructive theorems in Lean 4 v4.36.0 (0 sorry, 0 Classical.choice) with reproducible Rust, CUDA, Python, and WebGPU implementations: (1) 64-bit SWAR cellular automata (182.11 Gcells/s) and bitwise-reversible 2D Margolus lattice gases demonstrating zero-bit-loss microscopic time reversal alongside coarse-grained Boltzmann entropy growth; (2) shifted-coordinate stencils and mixed-precision iterative-refinement Conjugate Gradient across NVIDIA Turing (T4 16GB), Ampere (RTX 3050), and Ada (L4 24GB) GPUs (8.33 Gsites/s, 2.47x inside Ada 48 MB L2 vs. 1.75 Gsites/s at 4096 x 4096 in GDDR6 DRAM; 2.37e-11 relative error in 1-sweep mixed-precision CG); (3) exact rational ($\mathbb{Q}$) Gauss-Jordan Buckingham-$\Pi$ scaling (0.035% vs. 263.3% out-of-domain error); and (4) runtime safety fallbacks paired with exact trinomial McNemar power and Tango score confidence intervals.
```

**Comments:**
```text
8 pages, 4 figures, 6 tables. Interactive WebGPU observatory at https://scientia-finita.github.io and reproducible source repositories at https://github.com/Scientia-finita
```

**ACM-class:**
```text
G.4; F.4.1; D.2.4
```

**MSC-class:**
```text
65Y05, 68V20, 37B15, 62F03
```

**DOI:**
```text
10.5281/zenodo.24733979
```
