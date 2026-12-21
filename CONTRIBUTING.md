# Contributing to `Scientia-finita.github.io`

Improvements to the WebGPU shaders, deterministic TypeScript physics solvers, bilingual `EN`/`DE` explanations, accessibility, and companion monograph are welcome.

## Toolchain Setup

Requires Node.js `>= 24.15.0` (pinned in [`.nvmrc`](.nvmrc)) and `npm >= 11.19`. Python `>= 3.11` is used to run `scripts/check_spdx.py`.

```sh
git clone https://github.com/Scientia-finita/Scientia-finita.github.io.git
cd Scientia-finita.github.io
npm ci
```

## Quality Gates Before Submitting a Pull Request

```sh
npm run typecheck
npm run lint
npm test
npm run build
python3 scripts/check_spdx.py
```

## Mandatory Standards

1. **Claim parity and artifact binding:** Never hardcode an unregistered empirical number inside `src/i18n/en.ts` or `src/i18n/de.ts`. Register new measurements in `src/data/evidenceAutomata.ts` or `src/data/evidencePhysicsGate.ts` with their 64-hex SHA-256 artifact hash and ensure `npm test` confirms 100% EN/DE numeric parity.
2. **Zero external CDNs and strict CSP:** Self-host all assets. If you edit the `<script type="application/ld+json">` block in `index.html` or `de/index.html`, update the matching `'sha256-...'` token in the `Content-Security-Policy` meta tag (`claims.test.ts` verifies both).
3. **Modularity (< 700 lines) & React Hooks hygiene:** Keep every handwritten `.ts`, `.tsx`, and `.css` file under 700 lines, and never read or mutate `ref.current` during React render bodies.
4. **SPDX, LF, and typographic restraint:** Every `.ts`, `.tsx`, `.js`, `.mjs`, `.wgsl`, `.css`, and `.py` file must carry the two-line `Apache-2.0` SPDX header and LF (`\n`) line endings, and prose must contain zero em-dashes (`U+2014` or LaTeX `---`).
