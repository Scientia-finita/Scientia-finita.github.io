## Summary

- **Component / physics / data module(s) touched:**
- **Invariant or claim updated:**

## Verification Checklist

- [ ] `npm run typecheck` and `npm run lint` pass with zero warnings
- [ ] `npm test` confirms 100% EN/DE numeric parity, SHA-256 artifact binding, CSP JSON-LD hash integrity, and zero em-dashes
- [ ] `npm run build` compiles `/`, `/de/`, and `dist/sw.js` cleanly
- [ ] `python3 scripts/check_spdx.py` passes (two-line `Apache-2.0` SPDX headers and LF line endings)
- [ ] All handwritten source files stay under 700 lines
